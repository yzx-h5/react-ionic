import { get } from 'lodash';
import { store } from '@/redux/store';

import service from '@/utils/axios';
import config from '@/config';
import { MessageStructure } from '@/types/MessageStructure';
import { Message } from '@/types/Message';
import { ImageGenerationRequest, ImageGenerationResponse } from '@/types/ImageGeneration';

const { aiURL, aiImageURL, aiToken } = get(store.getState(), 'config') ||  config;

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
        model: 'DeepSeek-R1',
        stream: true,
        max_tokens: 8192,
        temperature: 0.6,
        top_p: 0.7,
        top_k: 50,
        frequency_penalty: 0
      }),
    });
    return res;
  } catch (error) {
    console.error('completions:', error);
    throw error;
  }
};

export const imageGenerations = async (params: ImageGenerationRequest): Promise<ImageGenerationResponse> => {
  try {
    const res = await fetch(aiImageURL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${aiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });
    
    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }
    
    const data = await res.json();
    return data;
  } catch (error) {
    console.error('imageGenerations:', error);
    throw error;
  }
};