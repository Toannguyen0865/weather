import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/weather';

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
