import { get } from 'lodash';
import { store } from '@/redux/store';

import service from '@/utils/axios';
import config from '@/config';
import { MessageStructure } from '@/types/MessageStructure';
import { Message } from '@/types/Message';

const { aiURL, aiToken } = get(store.getState(), 'config') ||  config;

export const nestCompletions = async (params: MessageStructure) => {
  try {
    const data = await service.post('/ai/completions', params);
    return data;
  } catch (error) {
    console.error('completions:', error);
    throw error;
  }
};

export const completions = async (messages: Message[]) => {
  try {
    const res = await fetch(aiURL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${aiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages,
        stream: true,
        max_tokens: 512,
        temperature: 0.7,
        top_p: 0.7,
        top_k: 50,
      }),
    });
    return res;
  } catch (error) {
    console.error('completions:', error);
    throw error;
  }
};