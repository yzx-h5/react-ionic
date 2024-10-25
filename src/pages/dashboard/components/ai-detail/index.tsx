import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState } from 'react';
import { IonSearchbar, IonContent, IonButton, IonIcon } from '@ionic/react';
import { searchOutline } from 'ionicons/icons';

import './index.scss';
import config from '@/config';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { Action } from '@/type/Action';

const AiDetail: React.FC<any> = (props) => {
  const userInfoState = useSelector((state: any) => state.userInfo);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [describe, setDescribe] = useState('');
  const [displayText, setDisplayText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInput = async (ev: Event) => {
    const target = ev.target as HTMLIonSearchbarElement;
    setDescribe(target.value?.toLowerCase() || '');
  };

  const handleCollect = async () => {
    try {
      if(!isEmpty(userInfoState.uiSecItemList) && userInfoState.role !=='admin') {
        if(!userInfoState.uiSecItemList.includes(Action.OPENAI_COMPLETIONS)) {
          showAlert('Forbidden resource');
          return;
        }
      }
      setLoading(true);
      const response = await fetch(config.aiURL, {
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

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      setDisplayText('');

      while (true) {
        const { value, done } = await reader!.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonData = line.replace('data: ', '').trim();
            if (jsonData !== '[DONE]') {
              try {
                const parsedData = JSON.parse(jsonData);
                const content = parsedData.choices[0].delta.content || '';

                setDisplayText((prev) => prev + content);
              } catch (error) {
                console.error('JSON parse error:', error);
              }
            }
          }
        }
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="search-box">
        <IonSearchbar
          className="search-input"
          value={describe}
          debounce={500}
          placeholder="搜索内容"
          onIonInput={handleInput}
          showClearButton="always"
        />
        <IonButton className='search-btn mg-r-5 edit' fill='clear' onClick={handleCollect}>
          <IonIcon slot="start" icon={searchOutline}></IonIcon>
        </IonButton>
      </div>
      <IonContent className='ion-padding'>
        <div className='display-text-box'>{displayText}</div>
      </IonContent>
    </>
  );
};

export default AiDetail;
