declare module 'i18n-jsautotranslate' {
  interface TranslateLanguage {
    getCurrent(): string;
    getLocal(): string;
    setUrlParamControl(paramName?: string): void;
    setLocal(language: string): void;
  }

  interface TranslateService {
    use(service: string): void;
  }

  interface TranslateListener {
    isStart: boolean;
    start(): void;
    stop(): void;
  }

  interface Translate {
    version: string;
    to: string;
    changeLanguage(languageName: string): void;
    execute(): void;
    service: TranslateService;
    language: TranslateLanguage;
    listener: TranslateListener;
    storage: {
      get(key: string): any;
      set(key: string, value: any): void;
    };
  }

  const translate: Translate;
  export default translate;
}

