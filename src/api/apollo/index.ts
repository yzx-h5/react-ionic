import axios from 'axios';
import { get } from 'lodash';
import { store } from '@/redux/store';
import config from '@/config';
const { apolloServicePath, appId, clusterName, namespaceName } = get(store.getState(), 'config') ||  config;

export const fetchConfig = async () => {
  try {
    const url = `${apolloServicePath}/${appId}/${clusterName}/${namespaceName}`;
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    throw error;
  }
};