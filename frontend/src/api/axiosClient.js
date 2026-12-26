import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL: API_URL,
  timeout: 45000,
});

axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('smartlms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
      if (!isAuthRoute) {
        localStorage.removeItem('smartlms_token');
        localStorage.removeItem('smartlms_user');
      }
    }
    return Promise.reject(error);
  }
);

export default axiosClient;
