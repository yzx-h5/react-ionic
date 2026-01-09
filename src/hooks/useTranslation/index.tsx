import { useState, useEffect, useCallback } from 'react';
import translate, { i18n, getCurrentLanguage, changeLanguage } from '@/i18n/config';
import zhTranslations from '@/i18n/locales/zh.json';
import enTranslations from '@/i18n/locales/en.json';

// 翻译资源
const translations: Record<string, any> = {
  zh: zhTranslations,
  en: enTranslations,
};

// 从嵌套对象中获取值
const getNestedValue = (obj: any, path: string): string => {
  const keys = path.split('.');
  let value = obj;
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return path;
    }
  }
  return typeof value === 'string' ? value : path;
};

export const useTranslation = () => {
  const [currentLang, setCurrentLang] = useState(getCurrentLanguage());
  useEffect(() => {
    const checkLanguage = () => {
      const newLang = getCurrentLanguage();
      if (newLang !== currentLang) {
        setCurrentLang(newLang);
      }
    };
    const interval = setInterval(checkLanguage, 100);

    return () => clearInterval(interval);
  }, [currentLang]);

  // 翻译函数
  const t = useCallback((key: string, options?: Record<string, any>): string => {
    const translation = getNestedValue(translations[currentLang] || translations.zh, key);
    if (options && translation) {
      let result = translation;
      Object.keys(options).forEach((optKey) => {
        result = result.replace(new RegExp(`{{${optKey}}}`, 'g'), String(options[optKey]));
      });
      return result;
    }
    
    return translation || key;
  }, [currentLang]);

  // 兼容 i18n 对象
  const i18nInstance = {
    ...i18n,
    changeLanguage: (lang: string) => {
      changeLanguage(lang);
      setCurrentLang(lang);
    },
    language: currentLang,
  };

  return {
    t,
    i18n: i18nInstance,
  };
};

