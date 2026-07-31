const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');

// Default cities for the dashboard
const DEFAULT_CITIES = ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Can Tho', 'Haiphong', 'Hue'];

// @route   GET /api/weather/dashboard
// @desc    Get weather for default dashboard cities
router.get('/dashboard', async (req, res) => {
  try {
    // Fetch all cities in parallel
    const weatherPromises = DEFAULT_CITIES.map(city => weatherService.getWeatherData(city).catch(err => ({ error: err.message, city })));
    const results = await Promise.all(weatherPromises);
    
    // Filter out errors if any city fails, or send them as errors
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving dashboard data' });
  }
});

// @route   GET /api/weather
// @desc    Get weather for a specific city
// @query   city - name of the city
router.get('/', async (req, res) => {
  const city = req.query.city;

  if (!city) {
    return res.status(400).json({ message: 'City parameter is required' });
  }

  try {
    const data = await weatherService.getWeatherData(city);
    res.json(data);
  } catch (error) {
    const status = error.message === 'City not found' ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
});

// @route   GET /api/weather/forecast
// @desc    Get 5-day forecast for a specific city
// @query   city - name of the city
router.get('/forecast', async (req, res) => {
  const city = req.query.city;

  if (!city) {
    return res.status(400).json({ message: 'City parameter is required' });
  }

  try {
    const data = await weatherService.getForecastData(city);
    res.json(data);
  } catch (error) {
    const status = error.message === 'City not found' ? 404 : 500;
    res.status(status).json({ message: error.message });
  }
});

// @route   GET /api/weather/tile/:layer/:z/:x/:y
// @desc    Proxy to OpenWeatherMap Tile API to keep API Key secure
router.get('/tile/:layer/:z/:x/:y', (req, res) => {
  const { layer, z, x, y } = req.params;
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const tileUrl = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${apiKey}`;
  
  // Require axios if not already required in this file (it's not)
  const axios = require('axios');
  
  axios({
    method: 'get',
    url: tileUrl,
    responseType: 'stream'
  })
  .then(response => {
    // Forward headers like content-type
    res.set('Content-Type', response.headers['content-type']);
    res.set('Cache-Control', 'public, max-age=86400'); // Cache tiles for 1 day
    response.data.pipe(res);
  })
  .catch(error => {
    console.error('Tile proxy error:', error.message);
    res.status(500).send('Error fetching tile');
  });
});

module.exports = router;
