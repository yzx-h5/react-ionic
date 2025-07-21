import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState, useRef, useMemo } from 'react';
import { IonButton, IonTextarea, IonIcon } from '@ionic/react';
import { paperPlaneOutline, refreshOutline, personOutline, sparklesOutline } from 'ionicons/icons';
import QuillEditor from '@/components/rich-text-editor';

import './index.scss';
import { completions } from '@/api/ai';
import { useAlert } from '@/hooks/useAlert';
import { Message } from '@/types/Message';
import ScrollToTop from '@/components/scroll-to-top';

const AiDetail: React.FC<any> = (props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const apiConfigs = useSelector((state: any) => state.apiConfigs);
  const { showAlert } = useAlert();
  const [rotate, setRotate] = useState(false);
  const [describe, setDescribe] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const contentRef = useRef('');
  const [currentMessage, setCurrentMessage] = useState<Message | null>(null);

  // 从API配置中获取OPENAI_COMPLETIONS的值
  const openaiCompletionsAction = useMemo(() => {
    const config = apiConfigs?.find((config: any) => config.value === 'OPENAI_COMPLETIONS');
    return config?.value || 'OPENAI_COMPLETIONS';
  }, [apiConfigs]);

  const handleInput = (value: string) => {
    setDescribe(value?.toLowerCase() || '');
  };

  const validateUserAccess = (): boolean => {
    return (
      isEmpty(userInfoState.uiSecItemList) ||
      userInfoState.role === 'admin' ||
      userInfoState.uiSecItemList.includes(openaiCompletionsAction)
    );
  };

  const addMessage = (role: 'user' | 'assistant', content: string) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { role, content, timestamp: new Date().toLocaleTimeString() },
    ]);
  };

  const processMessageContent = (content: string) => {
    // 检测代码块
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let processedContent = content;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const [fullMatch, language, code] = match;
      const codeBlock = `<div class="ql-code-block-container"><code class="ql-code-block">${code.trim()}</code></div>`;
      processedContent = processedContent.replace(fullMatch, codeBlock);
    }

    return processedContent;
  };

  const updateDisplayText = async (reader: ReadableStreamDefaultReader<Uint8Array>) => {
    const decoder = new TextDecoder('utf-8');
    contentRef.current = '';

    const newMessage: Message = {
      role: 'assistant' as const,
      content: '',
      timestamp: new Date().toLocaleTimeString()
    };

    setCurrentMessage(newMessage);
    setMessages(prev => [...prev, newMessage]);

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
              const deltaContent = parsedData.choices[0].delta.content || '';
              contentRef.current += deltaContent;

              setCurrentMessage(prev => {
                if (prev) {
                  return { ...prev, content: processMessageContent(contentRef.current) };
                }
                return prev;
              });
            } catch (error) {
              console.error('JSON parse error:', error);
            }
          }
        }
      });
    }

    // 完成后更新消息列表
    setMessages(prev => {
      const updated = [...prev];
      const lastMessage = updated[updated.length - 1];
      if (lastMessage.role === 'assistant') {
        lastMessage.content = processMessageContent(contentRef.current);
      }
      return updated;
    });
    setCurrentMessage(null);
  };

  const handleCollect = async () => {
    if (!validateUserAccess()) {
      showAlert('Forbidden resource');
      return;
    }

    addMessage('user', describe);
    setLoading(true);
    try {
      const newMessages = messages.map(({ timestamp, ...rest }) => rest);
      newMessages.push({ role: 'user', content: describe })
      const response = await completions(newMessages);
      setDescribe('');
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

  const handleOnly = async () => {
    setRotate(true);
    setTimeout(() => {
      setRotate(false);
      setMessages([]);
      setDescribe('');
    }, 500);
  };

  return (
    <div className='ion-padding chat-body'>
      <div className='chat-container'>
        <div className='chat-messages-box' ref={ containerRef }>
          { messages.map((msg, index) => (
            <div key={ index } className={ `message-box ${msg.role}` }>
              <div className='message-box-avatar'>{
                msg.role === 'user' ?
                  <IonIcon icon={ personOutline }></IonIcon> :
                  <IonIcon icon={ sparklesOutline }></IonIcon>
              } <span className='timestamp'>{ msg.timestamp }</span></div>
              <div className='message-box-content'>
                { currentMessage && index === messages.length - 1 ? (
                  <QuillEditor
                    id={ `message-${index}` }
                    className='message-quill-editor'
                    describe={ currentMessage.content }
                    readOnly={ true }
                  />
                ) : (
                  <QuillEditor
                    id={ `message-${index}` }
                    className='message-quill-editor'
                    describe={ msg.content }
                    readOnly={ true }
                  />
                ) }
                { currentMessage && index === messages.length - 1 && (
                  <span className='typing-cursor'>|</span>
                ) }
              </div>
            </div>
          )) }
          <ScrollToTop bottom={ 90 } right={ 30 } containerRef={ containerRef } />
        </div>
        <div className='chat-search-box'>
          <IonTextarea
            mode='md'
            className='search-input'
            fill='outline'
            value={ describe }
            onIonInput={ e => handleInput(e.detail.value as string) }
            placeholder='Enter text'
          >
            <IonButton
              fill='clear'
              slot='end'
              aria-label='Show/hide'
              disabled={ !describe || loading }
              onClick={ handleCollect }
            >
              <IonIcon slot='start' icon={ paperPlaneOutline }></IonIcon>
            </IonButton>
            <IonButton
              slot='end'
              fill='clear'
              className={ `transparent-btn ${rotate ? 'rotate' : ''}` }
              onClick={ handleOnly }
              shape='round'
            >
              <IonIcon slot='start' icon={ refreshOutline }></IonIcon>
            </IonButton>
          </IonTextarea>
        </div>
      </div>
    </div>
  );
};

export default AiDetail;
