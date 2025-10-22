import axios from 'axios';
import { get } from 'lodash';
import { store } from '@/redux/store';
import { setToken } from '@/redux/actions';

import config from '@/config';
const { baseURL, timeout } = get(store.getState(), 'config') || config;

const service = axios.create({
  baseURL,
  timeout: Number(timeout),
});

service.interceptors.request.use(
  async (config) => {
    const token = store.getState().token;
    if (token) {
      config.headers.authorization = `Bearer ${token}`;
      config.headers['Authorization-Swagger'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);


service.interceptors.response.use(
  (response) => {
    const jwtToken = get(response, 'headers.x-token');
    if (jwtToken) {
      store.dispatch(setToken(jwtToken));
    }
    if (response.status === 401) {
      console.error('Unauthorized');
    }
    return response.data;
  },
  (error) => {
    const { response } = error;
    if (response) {
      const statusCode = response.status;
      switch (statusCode) {
        case 400:
          console.error('Bad Request:', response.data);
          break;
        case 401:
          console.error('Unauthorized:', response.data);
          break;
        case 403:
          console.error('Token is invalid:', response.data);
          break;
        default:
          console.error('Error:', response.data);
      }
    } else {
      console.error('Request failed:', error.message);
    }
    return Promise.reject(error);
  }
);

export default service;
