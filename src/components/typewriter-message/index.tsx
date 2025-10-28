import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css';
import { TypewriterMessageProps, TextPart } from '../../types/TypewriterMessage';
import './index.scss';

const TypewriterMessage: React.FC<TypewriterMessageProps> = ({
  content,
  speed = 30,
  onComplete
}) => {
  const [displayedContent, setDisplayedContent] = useState('');
  const [isComplete, setIsComplete] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const currentIndexRef = useRef(0);

  // 解析内容为文本和代码块
  const parseContent = (text: string): TextPart[] => {
    if (!text) return [];

    const parts: TextPart[] = [];
    const codeRegex = /```(\w+)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      // 添加代码块前的文本
      if (match.index > lastIndex) {
        const textBefore = text.slice(lastIndex, match.index);
        if (textBefore.trim()) {
          parts.push({ type: 'text', content: textBefore });
        }
      }

      // 添加代码块
      const [, language, code] = match;
      parts.push({
        type: 'code',
        content: code,
        language: language || 'text'
      });

      lastIndex = match.index + match[0].length;
    }

    // 添加剩余文本
    if (lastIndex < text.length) {
      const remaining = text.slice(lastIndex);
      if (remaining.trim()) {
        parts.push({ type: 'text', content: remaining });
      }
    }

    // 如果没有找到任何内容，返回整个文本
    if (parts.length === 0 && text) {
      parts.push({ type: 'text', content: text });
    }

    return parts;
  };

  // 渲染当前显示的内容
  const renderDisplayedContent = () => {
    if (!displayedContent) return null;

    // 解析已显示的内容
    const parts = parseContent(displayedContent);

    // 处理未完成的代码块
    const lastPart = displayedContent.match(/```(\w+)?\n([\s\S]*)$/);
    if (lastPart && !displayedContent.includes('```', lastPart.index! + 3)) {
      // 有未完成的代码块，需要特殊处理
      const textBeforeCode = displayedContent.slice(0, lastPart.index);
      const [, language, incompleteCode] = lastPart;

      const completeParts = parseContent(textBeforeCode);
      if (incompleteCode.trim()) {
        completeParts.push({
          type: 'code',
          content: incompleteCode,
          language: language || 'text'
        });
      }

      return completeParts.map((part, index) => renderPart(part, index));
    }

    return parts.map((part, index) => renderPart(part, index));
  };

  const renderPart = (part: TextPart, index: number) => {
    if (part.type === 'code') {
      return renderCodeBlock(part.content, part.language || 'text', index);
    } else {
      return renderTextBlock(part.content, index);
    }
  };

  // 渲染文本块
  const renderTextBlock = (text: string, key: number) => (
    <motion.div
      key={ `text-${key}` }
      className='text-content'
      initial={ { opacity: 0 } }
      animate={ { opacity: 1 } }
      transition={ { duration: 0.2 } }
    >
      { text.split('\n').map((line, i) => {
        // 过滤掉空的文本行，避免渲染包含&nbsp;的div
        if (!line || line.trim() === '') {
          return null;
        }
        return (
          <div key={ i } className='text-line'>
            { line }
          </div>
        );
      }).filter(Boolean) }
    </motion.div>
  );

  // 渲染代码块
  const renderCodeBlock = (code: string, language: string, key: number) => {
    let highlightedCode = code;

    try {
      if (language && language !== 'text' && hljs.getLanguage(language)) {
        highlightedCode = hljs.highlight(code, { language }).value;
      } else {
        const result = hljs.highlightAuto(code);
        highlightedCode = result.value;
        language = result.language || 'text';
      }
    } catch (error) {
      console.warn('代码高亮失败:', error);
      highlightedCode = code;
    }

    return (
      <motion.div
        key={ `code-${key}` }
        className='code-block'
        initial={ { opacity: 0, y: 10 } }
        animate={ { opacity: 1, y: 0 } }
        transition={ { duration: 0.3 } }
      >
        <div className='code-header'>
          <span className='code-language'>{ language.toUpperCase() }</span>
        </div>
        <pre className='code-content'>
          <code
            className={ `hljs language-${language}` }
            dangerouslySetInnerHTML={ { __html: highlightedCode } }
          />
        </pre>
      </motion.div>
    );
  };

  // 打字机效果
  useEffect(() => {
    if (!content) {
      setDisplayedContent('');
      setIsComplete(false);
      return;
    }

    // 清除之前的定时器
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // 如果新内容比当前显示的内容短，重置
    if (content.length < displayedContent.length) {
      setDisplayedContent('');
      setIsComplete(false);
      currentIndexRef.current = 0;
    }

    setIsComplete(false);
    let isMounted = true;

    const typeNextChar = () => {
      if (!isMounted || currentIndexRef.current >= content.length) {
        if (isMounted && currentIndexRef.current >= content.length) {
          setIsComplete(true);
          onComplete?.();
        }
        return;
      }

      const char = content[currentIndexRef.current];
      currentIndexRef.current += 1;

      setDisplayedContent(content.slice(0, currentIndexRef.current));

      // 根据字符类型调整延迟
      let delay = speed;
      if (char === '\n') delay = speed * 1.2;
      else if (char === ' ') delay = speed * 1;
      else if (/[,.!?;:]/.test(char)) delay = speed * 1.5;
      else if (char === '`') delay = speed * 0.5;

      timeoutRef.current = setTimeout(typeNextChar, delay);
    };

    // 从当前位置开始打字
    if (currentIndexRef.current < content.length) {
      typeNextChar();
    } else {
      setIsComplete(true);
      onComplete?.();
    }

    return () => {
      isMounted = false;
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [content, speed, onComplete]);

  return (
    <div className='typewriter-message'>
      { renderDisplayedContent() }
      { !isComplete && (
        <motion.span
          className='cursor'
          animate={ { opacity: [1, 0] } }
          transition={ {
            duration: 0.8,
            repeat: Infinity,
            repeatType: 'reverse'
          } }
        >
          |
        </motion.span>
      ) }
    </div>
  );
};

export default TypewriterMessage; 