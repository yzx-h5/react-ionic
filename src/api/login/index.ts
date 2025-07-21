import config from '@/config';
import service from '@/utils/axios';
import { EmailLogin } from '@/types/EmailLogin';
import { Login } from '@/types/Login';
import { SendEmail } from '@/types/SendEmail';
import { Register } from '@/types/Register';
import { RetrievePassword } from '@/types/RetrievePassword';

export const checkToken = async () => {
  try {
    const data = await service.post('/auth/checkToken');
    return data;
  } catch (error) {
    console.error('Check token failed:', error);
    throw error;
  }
};

export const login = async (params: Login) => {
  try {
    const data = await service.post('/auth/login', params);
    return data;
  } catch (error) {
    console.error('Login failed:', error);
    throw error;
  }
};

export const sendEmail = async (params: SendEmail) => {
  try {
    const data = await service.post('/auth/sendEmail', params, {     
      headers: {
      'auth-token': config.emailAuthToken,
    }});
    return data;
  } catch (error) {
    console.error('sendEmail failed:', error);
    throw error;
  }
};

export const register = async (params: Register) => {
  try {
    const data = await service.post('/auth/register', params);
    return data;
  } catch (error) {
    console.error('register failed:', error);
    throw error;
  }
};

export const emailLogin = async (params: EmailLogin) => {
  try {
    const data = await service.post('/auth/emailLogin', params);
    return data;
  } catch (error) {
    console.error('emailLogin failed:', error);
    throw error;
  }
};

export const retrievePassword = async (params: RetrievePassword) => {
  try {
    const data = await service.post('/auth/retrievePassword', params);
    return data;
  } catch (error) {
    console.error('retrievePassword failed:', error);
    throw error;
  }
};

export const logout = async () => {
  try {
    const data = await service.post('/auth/logout');
    return data;
  } catch (error) {
    console.error('logout failed:', error);
    throw error;
  }
};