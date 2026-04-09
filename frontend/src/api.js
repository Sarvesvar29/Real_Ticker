import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const getTopStocks = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/stocks/top10`);
    return response;
  } catch (error) {
    console.error('Error fetching top stocks:', error);
    throw error;
  }
};

export const analyzeStock = async (ticker) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/stocks/${ticker}/analyze`);
    return response;
  } catch (error) {
    console.error('Error analyzing stock:', error);
    throw error;
  }
};