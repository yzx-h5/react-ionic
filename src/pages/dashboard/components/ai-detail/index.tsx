import { get, isEmpty } from 'lodash';
import { useSelector } from 'react-redux';
import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { IonButton, IonTextarea, IonIcon } from '@ionic/react';
import { paperPlaneOutline, refreshOutline, personOutline, sparklesOutline } from 'ionicons/icons';
import QuillEditor from '@/components/rich-text-editor';
import TypewriterMessage from '@/components/typewriter-message';

import './index.scss';
import { completions } from '@/api/ai';
import { useAlert } from '@/hooks/useAlert';
import { Message, StreamingMessage, MessageType } from '@/types/Message';
import { isStreamingMessage } from '@/utils/common';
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

  // 获取API配置
  const openaiCompletionsAction = useMemo(() => {
    const config = apiConfigs?.find((config: any) => config.value === 'OPENAI_COMPLETIONS');
    return config?.value || 'OPENAI_COMPLETIONS';
  }, [apiConfigs]);

  // 验证用户权限
  const validateUserAccess = useCallback((): boolean => {
    return (
      isEmpty(userInfoState.uiSecItemList) ||
      userInfoState.role === 'admin' ||
      userInfoState.uiSecItemList.includes(openaiCompletionsAction)
    );
  }, [userInfoState.uiSecItemList, userInfoState.role, openaiCompletionsAction]);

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
        if (keyboardHeight > 150) { // 键盘高度阈值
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

  // 添加消息
  const addMessage = useCallback((role: 'user' | 'assistant', content: string) => {
    const newMessage: Message = {
      role,
      content,
      timestamp: new Date().toLocaleTimeString()
    };
    setMessages(prev => [...prev, newMessage]);
    return newMessage;
  }, []);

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

  // 完成流式消息
  const completeStreamingMessage = useCallback((finalContent: string) => {
    setMessages(prev => {
      const updated = [...prev];
      const lastMessage = updated[updated.length - 1];
      if (lastMessage && 'isStreaming' in lastMessage && lastMessage.isStreaming) {
        // 替换为普通消息
        updated[updated.length - 1] = {
          role: 'assistant',
          content: finalContent,
          timestamp: lastMessage.timestamp
        };
      }
      return updated;
    });
  }, []);

  // 处理流式响应
  const handleStreamResponse = useCallback(async (reader: ReadableStreamDefaultReader<Uint8Array>) => {
    const decoder = new TextDecoder('utf-8');
    let content = '';
    let buffer = '';

    // 添加流式消息占位符
    addStreamingMessage();

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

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
              } catch (error) {
                console.error('JSON解析错误:', error);
              }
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
          } catch (error) {
            console.error('最终JSON解析错误:', error);
          }
        }
      }

      // 完成流式输出
      completeStreamingMessage(content);
    } catch (error) {
      console.error('流式处理错误:', error);
      completeStreamingMessage(content || '处理响应时发生错误');
    }
  }, [addStreamingMessage, updateStreamingMessage, completeStreamingMessage]);

  // 发送消息
  const handleSendMessage = useCallback(async () => {
    if (!validateUserAccess()) {
      showAlert('权限不足，无法访问此资源');
      return;
    }

    if (!inputText.trim()) return;

    // 添加用户消息
    addMessage('user', inputText);
    setLoading(true);
    
    // 滚动到底部
    setTimeout(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    }, 100);
    
    try {
      // 准备消息历史
      const conversationHistory = messages
        .filter(msg => !('isStreaming' in msg))
        .map(({ timestamp, ...rest }) => rest);
      
      conversationHistory.push({ role: 'user', content: inputText });
      
      // 发送请求
      const response = await completions(conversationHistory);
      setInputText('');
      
      const reader = response.body?.getReader();
      if (reader) {
        await handleStreamResponse(reader);
      }
    } catch (error: any) {
      showAlert(get(error, 'response.data.message', error.message || '请求失败'));
    } finally {
      setLoading(false);
    }
  }, [validateUserAccess, inputText, messages, addMessage, handleStreamResponse, showAlert]);

  // 清空对话
  const handleClearChat = useCallback(() => {
    setRotate(true);
    setTimeout(() => {
      setRotate(false);
      setMessages([]);
      setInputText('');
    }, 500);
  }, []);

  // 渲染单条消息
  const renderMessage = (msg: MessageType, index: number) => {
    const isUser = msg.role === 'user';
    const isStreaming = isStreamingMessage(msg);

    return (
      <div key={index} className={`message-item ${msg.role}`}>
        <div className="message-avatar">
          <IonIcon icon={isUser ? personOutline : sparklesOutline} />
          <span className="message-time">{msg.timestamp}</span>
        </div>
        <div className="message-content">
          {isUser ? (
            <QuillEditor
              id={`message-${index}`}
              className="message-editor"
              describe={msg.content}
              readOnly={true}
            />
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
      <div className="chat-messages" ref={containerRef}>
        {messages.map(renderMessage)}
        <ScrollToTop 
          bottom={keyboardVisible ? 180 : 150} 
          right={30} 
          containerRef={containerRef} 
        />
      </div>
      
      <div className="chat-input-area">
        <IonTextarea
          mode="md"
          className="chat-input"
          fill="outline"
          value={inputText}
          onIonInput={e => setInputText(e.detail.value || '')}
          onIonFocus={handleInputFocus}
          onIonBlur={handleInputBlur}
          placeholder="请输入您的问题..."
          rows={3}
        />
        <div className="chat-actions">
          <IonButton
            fill="clear"
            disabled={!inputText.trim() || loading}
            onClick={handleSendMessage}
          >
            <IonIcon icon={paperPlaneOutline} />
          </IonButton>
          <IonButton
            fill="clear"
            className={`refresh-btn ${rotate ? 'rotating' : ''}`}
            onClick={handleClearChat}
          >
            <IonIcon icon={refreshOutline} />
          </IonButton>
        </div>
      </div>
    </div>
  );
};

export default AiDetail;
