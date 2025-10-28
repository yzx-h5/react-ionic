import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { IonButton, IonIcon, IonFooter, IonToolbar, IonTitle, IonButtons } from '@ionic/react';
import { paperPlaneOutline, refreshOutline, personOutline, sparklesOutline, menuOutline, saveOutline } from 'ionicons/icons';
import TypewriterMessage from '@/components/typewriter-message';
import AiSessionSidebar from '@/components/ai-session-sidebar';
import { BehaviorSubject, Observable, filter, switchMap, retry, catchError, of, tap } from 'rxjs';

import './index.scss';
import { completions } from '@/api/ai';
import { useAlert } from '@/hooks/useAlert';
import { Message, StreamingMessage, MessageType } from '@/types/Message';
import { AiSession, AiSessionMessage } from '@/types/AiSession';
import { isStreamingMessage } from '@/utils/common';
import * as aiSessionAPI from '@/api/ai-session';
import ScrollToTop from '@/components/scroll-to-top';

const AiDetail: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const userInfoState = useSelector((state: any) => state.userInfo);
  const apiConfigs = useSelector((state: any) => state.apiConfigs);
  const { showAlert } = useAlert();

  const [rotate, setRotate] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loading, setLoading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // 会话管理状态
  const [currentSession, setCurrentSession] = useState<AiSession | null>(null);
  const [showSessionSidebar, setShowSessionSidebar] = useState(false);
  const [sessionTitle, setSessionTitle] = useState('新对话');

  // RxJS 观察者 - 用于观察消息状态变化
  const messagesSubject = useRef(new BehaviorSubject<MessageType[]>([]));
  const currentSessionSubject = useRef(new BehaviorSubject<AiSession | null>(null));
  const streamingCompleteSubject = useRef(new BehaviorSubject<{content: string, sessionId?: string} | null>(null));

  const streamingCompleteObservable = useMemo(() => {
    return streamingCompleteSubject.current.pipe(
      filter(data => data !== null),
      tap(data => {}),
      switchMap(data => {
        const { content, sessionId } = data!;
        const currentMessages = messagesSubject.current.value;
        const currentSession = currentSessionSubject.current.value;
        
        const lastMessage = currentMessages[currentMessages.length - 1];
        const isStreaming = lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming;
        
        if (isStreaming && lastMessage && content.trim()) {
          const timestamp = lastMessage.timestamp;
          const targetSessionId = sessionId || currentSession?.id;
          return new Observable(subscriber => {
            const saveMessage = async () => {
              try {
                await aiSessionAPI.saveMessage({
                  sessionId: targetSessionId!,
                  role: 'assistant',
                  content,
                  timestamp
                });
                subscriber.next({ success: true, content, timestamp });
                subscriber.complete();
              } catch (error) {
                subscriber.error(error);
              }
            };
            
            saveMessage();
          }).pipe(
            retry(3),
            catchError(error => {
              showAlert('AI回复保存失败，请检查网络连接');
              return of({ success: false, error });
            })
          );
        } else {
          return of({ success: false, reason: '条件不满足' });
        }
      })
    );
  }, [showAlert]);

  useEffect(() => {
    messagesSubject.current.next(messages);
  }, [messages]);

  useEffect(() => {
    currentSessionSubject.current.next(currentSession);
  }, [currentSession]);

  useEffect(() => {
    const subscription = streamingCompleteObservable.subscribe({
      next: (result: any) => {},
      error: (error) => {}
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [streamingCompleteObservable]);

  // 获取API配置
  const openaiCompletionsAction = useMemo(() => {
    const config = apiConfigs?.find((config: any) => config.value === 'OPENAI_COMPLETIONS');
    return config?.value || 'OPENAI_COMPLETIONS';
  }, [apiConfigs]);

  // 获取用户ID的帮助函数
  const getUserId = useCallback(() => {
    return userInfoState?._id || userInfoState?.username || 'anonymous';
  }, [userInfoState]);

  // 验证用户权限
  const validateUserAccess = useCallback((): boolean => {
    return (
      isEmpty(userInfoState.uiSecItemList) ||
      userInfoState.role === 'admin' ||
      userInfoState.uiSecItemList.includes(openaiCompletionsAction)
    );
  }, [userInfoState.uiSecItemList, userInfoState.role, openaiCompletionsAction]);

  // 生成会话标题
  const generateSessionTitle = useCallback((firstMessage: string): string => {
    const maxLength = 30;
    let title = firstMessage.trim();
    const commonPrefixes = ['请', '帮我', '我想', '能否', '可以', '如何', '怎么', '什么'];
    for (const prefix of commonPrefixes) {
      if (title.startsWith(prefix)) {
        title = title.substring(prefix.length);
        break;
      }
    }
    if (title.length > maxLength) {
      title = title.substring(0, maxLength) + '...';
    }
    return title || '新对话';
  }, []);

  const createNewSession = useCallback(async (firstMessage?: string): Promise<AiSession | null> => {
    const userId = getUserId();
    if (!userId || userId === 'anonymous') {
      showAlert('用户未登录，无法创建会话');
      return null;
    }

    try {
      const title = firstMessage ? generateSessionTitle(firstMessage) : '新对话';
      const response = await aiSessionAPI.createSession({ title, userId });
      const session = response.data.session;
      setCurrentSession(session);
      setSessionTitle(session.title);
      return session;
    } catch (error: any) {
      showAlert(error?.response?.data?.message || '创建会话失败');
      return null;
    }
  }, [getUserId, generateSessionTitle, showAlert]);

  const saveMessageToDB = useCallback(async (role: 'user' | 'assistant', content: string, timestamp: string) => {
    if (!currentSession)  return;
    try {
      await aiSessionAPI.saveMessage({
        sessionId: currentSession.id,
        role,
        content,
        timestamp
      });
    } catch (error) {
    }
  }, [currentSession]);

  // 加载会话消息
  const loadSessionMessages = useCallback(async (session: AiSession) => {
    try {
      const response = await aiSessionAPI.getSessionMessages({ 
        sessionId: session.id,
        page: 1,
        limit: 1000
      });
      const messages = response.data.messages;
      const formattedMessages: MessageType[] = messages.map((msg: AiSessionMessage) => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp
      }));
      setMessages(formattedMessages);
      setCurrentSession(session);
      setSessionTitle(session.title);
    } catch (error: any) {
      showAlert(error?.response?.data?.message || '加载会话失败');
    }
  }, [showAlert]);

  // 键盘检测逻辑
  useEffect(() => {
    let keyboardTimer: NodeJS.Timeout;
    const handleKeyboardShow = () => {
      clearTimeout(keyboardTimer);
      setKeyboardVisible(true);
      document.body.classList.add('keyboard-active');
    };

    const handleKeyboardHide = () => {
      clearTimeout(keyboardTimer);
      keyboardTimer = setTimeout(() => {
        setKeyboardVisible(false);
        document.body.classList.remove('keyboard-active');
      }, 150);
    };

    if (window.visualViewport) {
      const viewport = window.visualViewport as any;

      const handleViewportChange = () => {
        const keyboardHeight = window.innerHeight - viewport.height;
        if (keyboardHeight > 150) {
          handleKeyboardShow();
        } else {
          handleKeyboardHide();
        }
      };

      viewport.addEventListener('resize', handleViewportChange);

      return () => {
        clearTimeout(keyboardTimer);
        viewport.removeEventListener('resize', handleViewportChange);
        document.body.classList.remove('keyboard-active');
      };
    } else {
      let initialHeight = window.innerHeight;

      const handleResize = () => {
        const currentHeight = window.innerHeight;
        const heightDiff = initialHeight - currentHeight;

        if (heightDiff > 150) {
          handleKeyboardShow();
        } else {
          handleKeyboardHide();
        }
      };

      window.addEventListener('resize', handleResize);

      return () => {
        clearTimeout(keyboardTimer);
        window.removeEventListener('resize', handleResize);
        document.body.classList.remove('keyboard-active');
      };
    }
  }, []);

  const handleInputFocus = useCallback(() => {
    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }, 300);
  }, []);

  const handleInputBlur = useCallback(() => {
    setTimeout(() => {
      setKeyboardVisible(false);
      document.body.classList.remove('keyboard-active');
    }, 100);
  }, []);

  const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    const maxHeight = 120;
    const newHeight = Math.min(textarea.scrollHeight, maxHeight);
    textarea.style.height = `${newHeight}px`;
  }, []);

  // 添加消息
  const addMessage = useCallback(async (role: 'user' | 'assistant', content: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const newMessage: Message = {
      role,
      content,
      timestamp
    };
    setMessages(prev => [...prev, newMessage]);
    if (currentSession?.id && content.trim()) {
      let retryCount = 0;
      const maxRetries = 3;
      
      while (retryCount < maxRetries) {
        try {
          await aiSessionAPI.saveMessage({
            sessionId: currentSession.id,
            role,
            content,
            timestamp
          });
          console.log(`✅ ${role}消息保存成功`);
          break;
        } catch (error) {
          retryCount++;
          if (retryCount >= maxRetries) {
            showAlert('消息保存失败，请检查网络连接');
          } else {
            await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
          }
        }
      }
    }

    return newMessage;
  }, [currentSession, showAlert]);

  // 添加流式消息
  const addStreamingMessage = useCallback(() => {
    const streamingMessage: StreamingMessage = {
      role: 'assistant',
      content: '',
      isStreaming: true,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, streamingMessage]);
    return streamingMessage;
  }, []);

  // 更新流式消息内容
  const updateStreamingMessage = useCallback((content: string) => {
    setMessages(prev => {
      const updated = [...prev];
      const lastMessage = updated[updated.length - 1];
      if (lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming) {
        lastMessage.content = content;
      }
      return updated;
    });
  }, []);

  // 完成流式消息 - 使用RxJS重构
  const completeStreamingMessage = useCallback(async (finalContent: string, sessionId?: string) => {
    const currentMessages = messagesSubject.current.value;
    const lastMessage = currentMessages[currentMessages.length - 1];
    const hasStreamingMessage = lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming;
    
    if (!hasStreamingMessage) {
      return;
    }
    
    if (!finalContent.trim()) {
      return;
    }
    
    const targetSessionId = sessionId || currentSession?.id;
    if (!targetSessionId) {
      return;
    }
    setMessages(prev => {
      const updated = [...prev];
      const lastMsg = updated[updated.length - 1];
      
      if (lastMsg && 'isStreaming' in lastMsg && lastMsg.isStreaming) {
        updated[updated.length - 1] = {
          role: 'assistant',
          content: finalContent,
          timestamp: lastMsg.timestamp
        };
      }
      return updated;
    });
    streamingCompleteSubject.current.next({
      content: finalContent,
      sessionId
    });
  }, [currentSession]);

  // 处理流式响应
  const handleStreamResponse = useCallback(async (reader: ReadableStreamDefaultReader<Uint8Array>, sessionId?: string) => {
    const decoder = new TextDecoder('utf-8');
    let content = '';
    let buffer = '';
    addStreamingMessage();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const jsonData = line.replace('data: ', '').trim();
            if (jsonData && jsonData !== '[DONE]') {
              try {
                const parsedData = JSON.parse(jsonData);
                const deltaContent = parsedData.choices[0]?.delta?.content || '';
                content += deltaContent;
                updateStreamingMessage(content);
              } catch (error) { /* ignore parse error */ }
            }
          }
        }
      }

      // 处理缓冲区剩余数据
      if (buffer.startsWith('data: ')) {
        const jsonData = buffer.replace('data: ', '').trim();
        if (jsonData && jsonData !== '[DONE]') {
          try {
            const parsedData = JSON.parse(jsonData);
            const deltaContent = parsedData.choices[0]?.delta?.content || '';
            content += deltaContent;
          } catch (error) { /* ignore final parse error */ }
        }
      }
      completeStreamingMessage(content, sessionId);
    } catch (error) {
      completeStreamingMessage(content || '处理响应时发生错误', sessionId);
    }
  }, [addStreamingMessage, updateStreamingMessage, completeStreamingMessage]);

  // 发送消息
  const handleSendMessage = useCallback(async () => {
    if (!validateUserAccess()) {
      showAlert('权限不足，无法访问此资源');
      return;
    }

    if (!inputText.trim()) return;

    const userMessage = inputText.trim();

    setLoading(true);

    try {
      const conversationHistory = messages
        .filter(msg => !('isStreaming' in msg))
        .map(({ timestamp, ...rest }) => rest);

      conversationHistory.push({ role: 'user', content: userMessage });
      let sessionToUse = currentSession;
      if (!sessionToUse) {
        sessionToUse = await createNewSession(userMessage);
        if (!sessionToUse) {
          setLoading(false);
          return;
        }
      }

      setInputText('');
      const timestamp = new Date().toLocaleTimeString();
      const newMessage: Message = {
        role: 'user',
        content: userMessage,
        timestamp
      };
      setMessages(prev => [...prev, newMessage]);
      try {
        await aiSessionAPI.saveMessage({
          sessionId: sessionToUse.id,
          role: 'user',
          content: userMessage,
          timestamp
        });
      } catch (error) {
        console.error('保存用户消息失败:', error);
        /** ignore message save error */
      }

      // 滚动到底部
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      }, 100);

      const response = await completions(conversationHistory);

      const reader = response.body?.getReader();
      if (reader) {
        await handleStreamResponse(reader, sessionToUse.id);
      } else {
        try {
          const data = await response.json();
          const assistantContent = get(data, 'choices[0].message.content', get(data, 'content', '')) || '';
          if (assistantContent.trim()) {
            const timestamp = new Date().toLocaleTimeString();
            const newMessage: Message = {
              role: 'assistant',
              content: assistantContent,
              timestamp
            };
            setMessages(prev => [...prev, newMessage]);
            let retryCount = 0;
            const maxRetries = 3;
            while (retryCount < maxRetries) {
              try {
                await aiSessionAPI.saveMessage({
                  sessionId: sessionToUse.id,
                  role: 'assistant',
                  content: assistantContent,
                  timestamp
                });
                break;
              } catch (error) {
                retryCount++;
                if (retryCount >= maxRetries) {
                  showAlert('AI回复保存失败，请检查网络连接');
                } else {
                  await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
                }
              }
            }
          }
        } catch (e) {
          showAlert('解析AI回复失败');
        }
      }
    } catch (error: any) {
      showAlert(get(error, 'response.data.message', error.message || '请求失败'));
    } finally {
      setLoading(false);
    }
  }, [validateUserAccess, inputText, messages, currentSession, createNewSession, handleStreamResponse, showAlert, getUserId]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  const handleClearChat = useCallback(() => {
    setRotate(true);
    setTimeout(() => {
      setRotate(false);
      setMessages([]);
      setInputText('');
      setCurrentSession(null);
      setSessionTitle('新对话');
    }, 500);
  }, []);

  const handleSessionSelect = useCallback((session: AiSession) => {
    loadSessionMessages(session);
  }, [loadSessionMessages]);

  const handleNewSession = useCallback(() => {
    setMessages([]);
    setInputText('');
    setCurrentSession(null);
    setSessionTitle('新对话');
  }, []);

  const handleToggleSidebar = useCallback(() => {
    setShowSessionSidebar(true);
  }, []);

  // 渲染单条消息
  const renderMessage = (msg: MessageType, index: number) => {
    const isUser = msg.role === 'user';
    const isStreaming = isStreamingMessage(msg);

    return (
      <div key={index} className={`message-item ${msg.role}`}>
        <div className='message-avatar'>
          <IonIcon icon={isUser ? personOutline : sparklesOutline} />
          <span className='message-time'>{msg.timestamp}</span>
        </div>
        <div className='message-content'>
          {isUser ? (
            <div>{msg.content}</div>
          ) : (
            <TypewriterMessage
              content={msg.content}
              speed={isStreaming ? 5 : 0}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`ai-chat-container ${keyboardVisible ? 'keyboard-visible' : ''}`}>
        <IonToolbar className='chat-header'>
          <IonButtons slot='start'>
            <IonButton
              fill='clear'
              onClick={handleToggleSidebar}
              className='ai-menu-btn'
            >
              <IonIcon icon={menuOutline} />
            </IonButton>
          </IonButtons>
          <IonTitle>{sessionTitle}</IonTitle>          
          <IonButton 
            fill='clear' 
            slot='end' 
            onClick={handleClearChat}
            className={`refresh-btn ${rotate ? 'rotating' : ''}`}
            disabled={loading}
          >
            <IonIcon icon={refreshOutline} />
          </IonButton>
        </IonToolbar>

      <div className='chat-messages' ref={containerRef}>
        {messages.length === 0 ? (
          <div className='welcome-message'>
            <IonIcon icon={sparklesOutline} className='welcome-icon' />
            <h3>AI助手</h3>
            <p>你好！我是你的AI助手，有什么可以帮助你的吗？</p>
          </div>
        ) : (
          messages.map(renderMessage)
        )}
        <ScrollToTop
          bottom={keyboardVisible ? 180 : 150}
          right={30}
          containerRef={containerRef}
        />
      </div>

      <IonFooter className='chat-footer' translucent={true}>
        <div className='chat-input-container'>
          <div className='input-wrapper'>
            <textarea
              className='chat-input'
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                adjustTextareaHeight(e.target);
              }}
              onFocus={handleInputFocus}
              onBlur={handleInputBlur}
              onKeyDown={handleKeyDown}
              placeholder='请输入您的问题...'
              disabled={loading}
              rows={1}
              style={{ minHeight: '44px', maxHeight: '120px' }}
            />
            <IonButton
              fill='clear'
              className='send-button'
              disabled={!inputText.trim() || loading}
              onClick={handleSendMessage}
            >
              <IonIcon icon={paperPlaneOutline} />
            </IonButton>
          </div>
          {currentSession && (
            <div className='extra-actions'>
              <IonButton
                fill='clear'
                size='small'
                disabled={loading}
                title='保存会话'
              >
                <IonIcon icon={saveOutline} />
              </IonButton>
            </div>
          )}
        </div>
      </IonFooter>

      {/* 会话侧边栏 */}
      <AiSessionSidebar
        isOpen={showSessionSidebar}
        onClose={() => setShowSessionSidebar(false)}
        currentSessionId={currentSession?.id}
        onSessionSelect={handleSessionSelect}
        onNewSession={handleNewSession}
      />
    </div>
  );
};

export default AiDetail;
