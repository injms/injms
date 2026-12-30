import assert from 'node:assert/strict'
import test from 'node:test'

import getWeather, { describeTemperature } from '../data/weather.mjs'

test('temperature descriptions use the documented Celsius boundaries', () => {
  // Below 10°C is cold, 10–17°C is mild, 18–29°C is warm, and 30°C or above is scorchio.
  assert.equal(describeTemperature(9.9), 'cold')
  assert.equal(describeTemperature(10), 'mild')
  assert.equal(describeTemperature(17.9), 'mild')
  assert.equal(describeTemperature(18), 'warm')
  assert.equal(describeTemperature(29.9), 'warm')
  assert.equal(describeTemperature(30), 'scorchio')
})

test('weather request uses metric units and combines temperature with conditions', async () => {
  let requestedUrl
  const result = await getWeather({
    latitude: '51.23642',
    longitude: '-0.5702912',
    apiKey: 'test-key',
    fetchImpl: async (url) => {
      requestedUrl = url
      return {
        json: async () => ({
          main: { temp: 22 },
          weather: [{ id: 300, main: 'Drizzle' }],
        }),
      }
    },
  })

  assert.match(requestedUrl, /[?&]units=metric(?:&|$)/)
  assert.deepEqual(result, { currently: 'warm and drizzly' })
})

test('hot clear weather uses the issue example wording', async () => {
  const result = await getWeather({
    latitude: '-38.14852',
    longitude: '144.36017',
    apiKey: 'test-key',
    fetchImpl: async () => ({
      json: async () => ({
        main: { temp: 32 },
        weather: [{ id: 800, main: 'Clear' }],
      }),
    }),
  })

  assert.deepEqual(result, { currently: 'scorchio and bright' })
})

test('temperature phrase replaces the previous cold-weather duplicate', async () => {
  const result = await getWeather({
    latitude: '51.23642',
    longitude: '-0.5702912',
    apiKey: 'test-key',
    fetchImpl: async () => ({
      json: async () => ({
        main: { temp: 4 },
        weather: [{ id: 511, main: 'Rain' }],
      }),
    }),
  })

  assert.deepEqual(result, { currently: 'cold and rainy' })
})
