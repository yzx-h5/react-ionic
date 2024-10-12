import CryptoJS from 'crypto-js';
import moment from 'moment';
import { useSelector } from 'react-redux';
import config from '@/config';

/**
 * 加密password用于http请求
 * @param password 
 * @returns 
 */
export const encryptPassword = (password: string | CryptoJS.lib.WordArray) => {
  const encryptedPassword = CryptoJS.AES.encrypt(password, config.secretKey).toString();
  return encryptedPassword;
}

export const getImageUrl = (thumbnail: string, token?: string) => {
  return `${config.baseURL}/file/get?docId=${thumbnail}&token=${token? token : useSelector((state: any) => state.token)}`;
};

export const formatDate = (date: string, type = 'YYYY-MM-DD HH:mm:ss') => {
  const formattedDate = moment(date).format(type);
  return formattedDate;
};

export const highlightSearchText = (text: string, searchText: string) => {
  if (!searchText) return text;
  const regex = new RegExp(`(${searchText})`, 'gi');
  const highlightedText = text.replace(regex, '<mark>$1</mark>');
  return highlightedText;
};
