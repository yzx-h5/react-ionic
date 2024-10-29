
import config from '@/config';
import service from '@/utils/axios';
import { MessageStructure } from '@/type/MessageStructure';

export const nestCompletions = async (params: MessageStructure) => {
  try {
    const data = await service.post('/ai/completions', params);
    return data;
  } catch (error) {
    console.error('completions:', error);
    throw error;
  }
};

export const completions = async (describe: string) => {
  try {
    const res = await fetch(config.aiURL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.aiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          {
            role: 'user',
            content: describe,
          },
        ],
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