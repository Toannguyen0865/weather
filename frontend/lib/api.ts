import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://weather-g954.onrender.com/api/weather';

export const fetchDashboardWeather = async () => {
  const response = await axios.get(`${API_BASE_URL}/dashboard`);
  return response.data;
};

export const fetchCityWeather = async (city: string) => {
  const response = await axios.get(`${API_BASE_URL}?city=${city}`);
  return response.data;
};

export const fetchCityForecast = async (city: string) => {
  const response = await axios.get(`${API_BASE_URL}/forecast?city=${city}`);
  return response.data;
};
