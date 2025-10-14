import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { IonButton, IonTextarea, IonIcon, IonFooter, IonToolbar, IonTitle, IonButtons, IonMenuButton } from '@ionic/react';
import { paperPlaneOutline, refreshOutline, personOutline, sparklesOutline, menuOutline, saveOutline } from 'ionicons/icons';
import TypewriterMessage from '@/components/typewriter-message';
import AiSessionSidebar from '@/components/ai-session-sidebar';
import { BehaviorSubject, Observable, combineLatest, filter, map, switchMap, retry, catchError, of, tap } from 'rxjs';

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

  // RxJS 流式消息完成观察者
  const streamingCompleteObservable = useMemo(() => {
    return streamingCompleteSubject.current.pipe(
      filter(data => data !== null),
      tap(data => console.log('🎯 RxJS 流式消息完成事件触发:', data)),
      switchMap(data => {
        const { content, sessionId } = data!;
        
        // 直接使用当前状态，而不是观察者
        const currentMessages = messagesSubject.current.value;
        const currentSession = currentSessionSubject.current.value;
        
        const lastMessage = currentMessages[currentMessages.length - 1];
        const isStreaming = lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming;
        
        console.log('🔍 RxJS 检查最后一条消息:', { 
          hasLastMessage: !!lastMessage,
          isStreaming,
          messageRole: lastMessage?.role,
          messageContentLength: lastMessage?.content?.length || 0
        });
        
        if (isStreaming && lastMessage && content.trim()) {
          const timestamp = lastMessage.timestamp;
          const targetSessionId = sessionId || currentSession?.id;
          
          console.log('✅ RxJS 找到流式消息，准备保存:', { timestamp, targetSessionId, contentLength: content.length });
          
          // 创建保存消息的Observable
          return new Observable(subscriber => {
            const saveMessage = async () => {
              try {
                await aiSessionAPI.saveMessage({
                  sessionId: targetSessionId!,
                  role: 'assistant',
                  content,
                  timestamp
                });
                console.log('✅ RxJS AI流式回复保存成功');
                subscriber.next({ success: true, content, timestamp });
                subscriber.complete();
              } catch (error) {
                console.error('❌ RxJS 保存AI流式回复失败:', error);
                subscriber.error(error);
              }
            };
            
            saveMessage();
          }).pipe(
            retry(3), // 重试3次
            catchError(error => {
              console.error('❌ RxJS AI流式回复保存最终失败:', error);
              showAlert('AI回复保存失败，请检查网络连接');
              return of({ success: false, error });
            })
          );
        } else {
          console.warn('⚠️ RxJS 跳过保存 - 条件不满足:', { 
            isStreaming, 
            hasLastMessage: !!lastMessage, 
            hasContent: !!content.trim(),
            hasSession: !!currentSession
          });
          return of({ success: false, reason: '条件不满足' });
        }
      })
    );
  }, [showAlert]);

  // 订阅RxJS观察者
  useEffect(() => {
    // 更新消息观察者
    messagesSubject.current.next(messages);
  }, [messages]);

  useEffect(() => {
    // 更新会话观察者
    currentSessionSubject.current.next(currentSession);
  }, [currentSession]);

  useEffect(() => {
    // 订阅流式消息完成观察者
    const subscription = streamingCompleteObservable.subscribe({
      next: (result: any) => {
        if (result?.success) {
          console.log('🎉 RxJS 流式消息保存完成');
        }
      },
      error: (error) => {
        console.error('❌ RxJS 流式消息保存错误:', error);
      }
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

  // 注意：不再需要初始化 IndexedDB，改用 API

  // 生成会话标题
  const generateSessionTitle = useCallback((firstMessage: string): string => {
    const maxLength = 30;
    let title = firstMessage.trim();

    // 移除常见的开场白
    const commonPrefixes = ['请', '帮我', '我想', '能否', '可以', '如何', '怎么', '什么'];
    for (const prefix of commonPrefixes) {
      if (title.startsWith(prefix)) {
        title = title.substring(prefix.length);
        break;
      }
    }

    // 截断并添加省略号
    if (title.length > maxLength) {
      title = title.substring(0, maxLength) + '...';
    }

    return title || '新对话';
  }, []);

  // 创建新会话
  const createNewSession = useCallback(async (firstMessage?: string): Promise<AiSession | null> => {
    const userId = getUserId();

    if (!userId || userId === 'anonymous') {
      showAlert('用户未登录，无法创建会话');
      return null;
    }

    try {
      const title = firstMessage ? generateSessionTitle(firstMessage) : '新对话';

      const response = await aiSessionAPI.createSession({ title, userId });
      // 后端返回的数据结构是 { statusCode, message, data: { session } }
      const session = response.data.session;

      setCurrentSession(session);
      setSessionTitle(session.title);

      return session;
    } catch (error: any) {
      showAlert(error?.response?.data?.message || '创建会话失败');
      return null;
    }
  }, [getUserId, generateSessionTitle, showAlert]);

  // 保存消息到API
  const saveMessageToDB = useCallback(async (role: 'user' | 'assistant', content: string, timestamp: string) => {
    // 如果没有当前会话，暂时跳过保存，因为会话还在创建中
    if (!currentSession) {
      return;
    }

    try {
      await aiSessionAPI.saveMessage({
        sessionId: currentSession.id,
        role,
        content,
        timestamp
      });
    } catch (error) {
      console.error('❌ 保存消息失败:', error);
    }
  }, [currentSession]);

  // 加载会话消息
  const loadSessionMessages = useCallback(async (session: AiSession) => {
    try {
      const response = await aiSessionAPI.getSessionMessages({ 
        sessionId: session.id,
        page: 1,
        limit: 1000 // 加载所有消息
      });
      // 后端返回的数据结构是 { statusCode, message, data: { messages, total, page, limit } }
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
      }, 150); // 防抖延迟
    };

    // 使用 Visual Viewport API（现代方法）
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
      // 降级方案：监听窗口大小变化
      let initialHeight = window.innerHeight;

      const handleResize = () => {
        const currentHeight = window.innerHeight;
        const heightDiff = initialHeight - currentHeight;

        if (heightDiff > 150) { // 键盘高度阈值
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

  // 输入框焦点处理
  const handleInputFocus = useCallback(() => {
    // iOS上确保键盘显示时输入框可见
    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }, 300);
  }, []);

  const handleInputBlur = useCallback(() => {
    // 延迟处理，防止键盘隐藏时的闪烁
    setTimeout(() => {
      setKeyboardVisible(false);
      document.body.classList.remove('keyboard-active');
    }, 100);
  }, []);

  // 自动调整输入框高度
  const adjustTextareaHeight = useCallback((textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    const maxHeight = 120; // 最大高度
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

    // 保存到数据库 - 使用重试机制
    if (currentSession?.id && content.trim()) {
      console.log(`🔄 开始保存${role}消息到数据库:`, { sessionId: currentSession.id, contentLength: content.length });
      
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
          console.error(`❌ 保存${role}消息失败 (第${retryCount}次尝试):`, error);
          
          if (retryCount >= maxRetries) {
            console.error(`❌ ${role}消息保存最终失败，已达到最大重试次数`);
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
    console.log('🎯 completeStreamingMessage 被调用 (RxJS版本):', { 
      finalContentLength: finalContent.length, 
      sessionId, 
      currentSessionId: currentSession?.id 
    });
    
    // 先检查是否有流式消息需要完成
    const currentMessages = messagesSubject.current.value;
    const lastMessage = currentMessages[currentMessages.length - 1];
    const hasStreamingMessage = lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming;
    
    if (!hasStreamingMessage) {
      console.warn('⚠️ 没有找到流式消息，跳过完成操作');
      return;
    }
    
    if (!finalContent.trim()) {
      console.warn('⚠️ AI回复内容为空，跳过保存');
      return;
    }
    
    const targetSessionId = sessionId || currentSession?.id;
    if (!targetSessionId) {
      console.warn('⚠️ 没有会话ID，跳过保存');
      return;
    }
    
    console.log('✅ 条件检查通过，开始处理流式消息完成');
    
    // 更新消息状态（将流式消息转换为普通消息）
    setMessages(prev => {
      const updated = [...prev];
      const lastMsg = updated[updated.length - 1];
      
      if (lastMsg && 'isStreaming' in lastMsg && lastMsg.isStreaming) {
        console.log('✅ 找到流式消息，转换为普通消息');
        // 替换为普通消息
        updated[updated.length - 1] = {
          role: 'assistant',
          content: finalContent,
          timestamp: lastMsg.timestamp
        };
      }
      return updated;
    });

    // 触发RxJS观察者来处理保存逻辑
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

    // 添加流式消息占位符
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

      // 完成流式输出
      console.log('🌊 流式响应完成，准备保存:', { contentLength: content.length, sessionId });
      completeStreamingMessage(content, sessionId);
    } catch (error) {
      console.error('🌊 流式响应处理错误:', error);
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
      // 准备消息历史（在添加新消息之前）
      const conversationHistory = messages
        .filter(msg => !('isStreaming' in msg))
        .map(({ timestamp, ...rest }) => rest);

      conversationHistory.push({ role: 'user', content: userMessage });

      // 如果没有当前会话，创建新会话
      let sessionToUse = currentSession;
      if (!sessionToUse) {
        sessionToUse = await createNewSession(userMessage);
        if (!sessionToUse) {
          setLoading(false);
          return;
        }
      }

      // 清空输入框（在确保会话创建成功后）
      setInputText('');

      // 添加用户消息到界面
      const timestamp = new Date().toLocaleTimeString();
      const newMessage: Message = {
        role: 'user',
        content: userMessage,
        timestamp
      };
      setMessages(prev => [...prev, newMessage]);

      // 保存用户消息到API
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

      // 发送请求
      const response = await completions(conversationHistory);

      const reader = response.body?.getReader();
      if (reader) {
        await handleStreamResponse(reader, sessionToUse.id);
      } else {
        try {
          const data = await response.json();
          const assistantContent = get(data, 'choices[0].message.content', get(data, 'content', '')) || '';
          
          if (assistantContent.trim()) {
            console.log('🔄 开始保存非流式AI回复到数据库:', { sessionId: sessionToUse.id, contentLength: assistantContent.length });
            
            // 添加消息到界面
            const timestamp = new Date().toLocaleTimeString();
            const newMessage: Message = {
              role: 'assistant',
              content: assistantContent,
              timestamp
            };
            setMessages(prev => [...prev, newMessage]);
            
            // 确保保存到数据库 - 重试机制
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
                console.log('✅ 非流式AI回复保存成功');
                break;
              } catch (error) {
                retryCount++;
                console.error(`❌ 保存非流式AI回复失败 (第${retryCount}次尝试):`, error);
                
                if (retryCount >= maxRetries) {
                  console.error('❌ 非流式AI回复保存最终失败，已达到最大重试次数');
                  showAlert('AI回复保存失败，请检查网络连接');
                } else {
                  await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
                }
              }
            }
          } else {
            console.warn('⚠️ AI回复内容为空，跳过保存');
          }
        } catch (e) {
          console.error('❌ 解析非流式响应失败:', e);
          showAlert('解析AI回复失败');
        }
      }
    } catch (error: any) {
      showAlert(get(error, 'response.data.message', error.message || '请求失败'));
    } finally {
      setLoading(false);
    }
  }, [validateUserAccess, inputText, messages, currentSession, createNewSession, handleStreamResponse, showAlert, getUserId]);

  // 处理键盘快捷键
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // 清空对话（创建新会话）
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

  // 会话管理回调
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
    // 始终打开侧边栏，避免切换导致偶发不显示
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
              speed={isStreaming ? 30 : 0}
            />
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`ai-chat-container ${keyboardVisible ? 'keyboard-visible' : ''}`}>
      {/* 头部工具栏 */}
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
