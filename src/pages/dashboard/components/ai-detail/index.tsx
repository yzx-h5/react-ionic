import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState } from 'react';
import { IonSearchbar, IonButton, IonIcon } from '@ionic/react';
import { paperPlaneOutline } from 'ionicons/icons';

import './index.scss';
import { completions } from '@/api/ai';
import { useAlert } from '@/hooks/useAlert';
import { Action } from '@/type/Action';

const AiDetail: React.FC<any> = (props) => {
  const userInfoState = useSelector((state: any) => state.userInfo);
  const { showAlert } = useAlert();
  const [describe, setDescribe] = useState('');
  const [displayText, setDisplayText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleInput = (ev: Event) => {
    const target = ev.target as HTMLIonSearchbarElement;
    setDescribe(target.value?.toLowerCase() || '');
  };

  const validateUserAccess = (): boolean => {
    return (
      isEmpty(userInfoState.uiSecItemList) || 
      userInfoState.role === 'admin' || 
      userInfoState.uiSecItemList.includes(Action.OPENAI_COMPLETIONS)
    );
  };

  const updateDisplayText = async (reader: ReadableStreamDefaultReader<Uint8Array>) => {
    const decoder = new TextDecoder('utf-8');
    setDisplayText('');
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      lines.forEach((line) => {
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
      });
    }
  };

  const handleCollect = async () => {
    if (!validateUserAccess()) {
      showAlert('Forbidden resource');
      return;
    }

    setLoading(true);
    try {
      const response = await completions(describe);
      const reader = response.body?.getReader();
      if (reader) {
        await updateDisplayText(reader);
      }
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className='search-box'>
        <IonSearchbar
          className='search-input'
          value={describe}
          debounce={500}
          color='light'
          placeholder='给模型发送消息'
          onIonInput={handleInput}
          showClearButton='always'
        />
        <IonButton disabled={!describe} className='search-btn mg-r-5 edit' fill='clear' onClick={handleCollect}>
          <IonIcon slot='start' icon={paperPlaneOutline}></IonIcon>
        </IonButton>
      </div>
      <div className='display-text-body'>
        <div className='display-text-box'>{displayText}</div>
      </div>
    </>
  );
};

export default AiDetail;
