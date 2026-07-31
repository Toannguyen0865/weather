const axios = require('axios');
const NodeCache = require('node-cache');

// Cache config: stdTTL is standard time to live in seconds (e.g., 10 mins = 600 seconds)
const cache = new NodeCache({ stdTTL: 600, checkperiod: 620 });

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const getWeatherData = async (city) => {
  const cacheKey = `weather_${city.toLowerCase()}`;
  
  // 1. Check if we have cached data
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log(`[Cache Hit] Serving weather for ${city}`);
    return { ...cachedData, cached: true };
  }

  console.log(`[Cache Miss] Fetching weather for ${city} from API...`);
  
  // 2. If not, fetch from OpenWeatherMap
  try {
    let queryCity = city;
    // Fix OpenWeatherMap API issue where 'Hai Phong' returns 404 but 'Haiphong' works
    queryCity = queryCity.replace(/hai phong/i, 'Haiphong');
    
    const response = await axios.get(BASE_URL, {
      params: {
        q: queryCity,
        appid: API_KEY,
        units: 'metric', // Using metric (Celsius) by default
      }
    });

    let uvIndex = 0;
    try {
      const lat = response.data.coord.lat;
      const lon = response.data.coord.lon;
      const uvRes = await axios.get(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index`);
      uvIndex = uvRes.data.current.uv_index;
    } catch (e) {
      console.error('Error fetching UV Index:', e.message);
    }

    const weatherData = {
      id: response.data.id,
      name: response.data.name,
      country: response.data.sys.country,
      temp: response.data.main.temp,
      feels_like: response.data.main.feels_like,
      humidity: response.data.main.humidity,
      description: response.data.weather[0].description,
      icon: response.data.weather[0].icon,
      wind_speed: response.data.wind.speed,
      wind_deg: response.data.wind.deg,
      pressure: response.data.main.pressure,
      visibility: response.data.visibility,
      clouds: response.data.clouds ? response.data.clouds.all : 0,
      uv_index: uvIndex,
      timestamp: new Date().toISOString(),
      city: city.includes(',') ? city.split(',')[0] : city,
      lat: response.data.coord.lat,
      lon: response.data.coord.lon
    };

    // 3. Store the result in cache
    cache.set(cacheKey, weatherData);
    
    return { ...weatherData, cached: false };
  } catch (error) {
    if (error.response && error.response.status === 404) {
       throw new Error('City not found');
    }
    console.error('Error fetching from external API:', error.message);
    throw new Error('Failed to fetch weather data');
  }
};

const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';

const getForecastData = async (city) => {
  const cacheKey = `forecast_${city.toLowerCase()}`;
  
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log(`[Cache Hit] Serving forecast for ${city}`);
    return { ...cachedData, cached: true };
  }

  console.log(`[Cache Miss] Fetching forecast for ${city} from API...`);
  
  try {
    let queryCity = city;
    queryCity = queryCity.replace(/hai phong/i, 'Haiphong');

    const response = await axios.get(FORECAST_URL, {
      params: {
        q: queryCity,
        appid: API_KEY,
        units: 'metric',
      }
    });

    const forecastData = {
      city: response.data.city,
      list: response.data.list.map(item => ({
        dt: item.dt,
        temp: item.main.temp,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
        wind_speed: item.wind.speed,
        humidity: item.main.humidity
      }))
    };

    // Cache forecast for 30 minutes (1800 seconds) since it changes less frequently
    cache.set(cacheKey, forecastData, 1800);
    
    return { ...forecastData, cached: false };
  } catch (error) {
    if (error.response && error.response.status === 404) {
       throw new Error('City not found');
    }
    console.error('Error fetching forecast from external API:', error.message);
    throw new Error('Failed to fetch forecast data');
  }
};

module.exports = {
  getWeatherData,
  getForecastData
};
