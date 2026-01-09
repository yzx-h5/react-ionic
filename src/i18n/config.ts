import translate from 'i18n-jsautotranslate';

const languageMap: Record<string, string> = {
  'zh': 'chinese_simplified',
  'en': 'english',
  'zh-CN': 'chinese_simplified',
  'zh-TW': 'chinese_traditional',
  'ja': 'japanese',
  'ko': 'korean',
};

const reverseLanguageMap: Record<string, string> = {
  'chinese_simplified': 'zh',
  'chinese_traditional': 'zh-TW',
  'english': 'en',
  'japanese': 'ja',
  'korean': 'ko',
};

let isInitialized = false;

export const initTranslate = () => {
  if (isInitialized) return;
  
  translate.service.use('client.edge');
  
  if (translate.language && typeof translate.language.setUrlParamControl === 'function') {
    translate.language.setUrlParamControl();
  }

  const savedLanguage = localStorage.getItem('language') || 'zh';
  const translateLanguage = languageMap[savedLanguage] || 'chinese_simplified';
  translate.changeLanguage(translateLanguage);
  
  if (translate.listener && typeof translate.listener.start === 'function' && !translate.listener.isStart) {
    translate.listener.start();
  }
  
  translate.execute();
  isInitialized = true;
};

export const changeLanguage = (lang: string) => {
  const translateLanguage = languageMap[lang] || 'chinese_simplified';
  translate.changeLanguage(translateLanguage);
  localStorage.setItem('language', lang);
};

export const getCurrentLanguage = (): string => {
  try {
    if (translate.language && typeof translate.language.getCurrent === 'function') {
      const translateLanguage = translate.language.getCurrent();
      return reverseLanguageMap[translateLanguage] || 'zh';
    }
    return localStorage.getItem('language') || 'zh';
  } catch (error) {
    console.warn('获取当前语言失败:', error);
    return localStorage.getItem('language') || 'zh';
  }
};

export const getLocalLanguage = (): string => {
  try {
    if (translate.language && typeof translate.language.getLocal === 'function') {
      const translateLanguage = translate.language.getLocal();
      return reverseLanguageMap[translateLanguage] || 'zh';
    }
    const browserLang = navigator.language || (navigator as any).userLanguage || 'zh';
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  } catch (error) {
    console.warn('获取本地语言失败:', error);
    const browserLang = navigator.language || (navigator as any).userLanguage || 'zh';
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  }
};

export const i18n = {
  changeLanguage: (lang: string) => {
    changeLanguage(lang);
  },
  get language() {
    return getCurrentLanguage();
  },
  on: () => {},
  off: () => {},
};

export default translate;
