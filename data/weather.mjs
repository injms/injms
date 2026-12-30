export const describeTemperature = (temperature) => {
  // These thresholds use the metric temperature requested from OpenWeather.
  // Below 10°C is cold, 10–17°C is mild, 18–29°C is warm, and 30°C or above is scorchio.
  if (temperature < 10) return 'cold'
  if (temperature < 18) return 'mild'
  if (temperature < 30) return 'warm'
  return 'scorchio'
}

const getWeather = async ({ latitude, longitude, apiKey, fetchImpl = fetch }) => {
  const weatherAPIURI = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`
  const { weather, main } = await (await fetchImpl(weatherAPIURI)).json()

  // TODO: Use the more descriptive `description` rather than the `main`; this
  // will allow for `light thunderstorm`, `thunderstorm with heavy rain` etc
  // rather than the more vague `thunderstorm`.
  const dictionary = {
    Ash: 'ashy',
    Clear: 'bright',
    Clouds: 'cloudy',
    Drizzle: 'drizzly',
    Dust: 'dusty',
    Fog: 'foggy',
    Haze: 'hazy',
    Mist: 'misty',
    Rain: 'rainy',
    Sand: 'sandy',
    Smoke: 'smokey',
    Snow: 'snowy',
    Squall: 'squally',
    Thunderstorm: 'stormy',
    Tornado: 'really really windy',
  }

  const idDictionary = {
    '500': 'drizzly',
    '501': 'rainy',
    '502': 'chucking-it-down',
    '503': 'bucketing-it-down',
    '504': 'extremely rainy',
    '511': 'rainy',
    '520': 'slightly showery',
    '521': 'showery',
    '522': 'very showery',
    '531': 'very very showery',
    '801': 'slightly cloudy',
    '802': 'cloudy',
    '803': 'moderately cloudy',
    '804': 'very cloudy',
  }

  const conditions = idDictionary[weather[0].id.toString()] || dictionary[weather[0].main]

  return {
    currently: `${describeTemperature(main.temp)} and ${conditions}`,
  }
}

export default getWeather
