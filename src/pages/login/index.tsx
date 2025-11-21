import React, { useState, useRef, useEffect, Suspense, lazy, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { IonPage, IonFooter } from '@ionic/react';
import { useTranslation } from 'react-i18next';

import './index.scss';
import LoginInput from './components/login-input';
import RegistrationInput from './components/registration-input';
import ForgetPasswordInput from './components/forget-password-input';
import { SETCONFIG, SETLANGUAGE } from '@/redux/type';
import loginBg from '@/assets/images/login-bg.jpeg';

const StarsCanvas = lazy(() => import('@/components/canvas/stars'));

const Login: React.FC = () => {
  const [titleValue, setDynamicValue] = useState('Login to Nest-ionic');
  const [showInput, setInputVisible] = useState('login');
  const [shouldRenderCanvas, setShouldRenderCanvas] = useState(false);
  const [isBgLoaded, setIsBgLoaded] = useState(false);
  const language = useSelector((state: any) => state.language);
  const dispatch = useDispatch();
  const nodeRef = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language, i18n]);

  useEffect(() => {
    const img = new Image();
    img.src = loginBg;

    const handleLoad = () => setIsBgLoaded(true);
    const handleError = () => setIsBgLoaded(true); 

    img.addEventListener('load', handleLoad);
    img.addEventListener('error', handleError);

    return () => {
      img.removeEventListener('load', handleLoad);
      img.removeEventListener('error', handleError);
    };
  }, []);

  useEffect(() => {
    if (!isBgLoaded) return;
    let cancelled = false;
    const idleScheduler = (window as any).requestIdleCallback;
    const idleCanceler = (window as any).cancelIdleCallback;
    let idleHandle: number | undefined;
    let timeoutHandle: number | undefined;

    const triggerRender = () => {
      if (!cancelled) {
        setShouldRenderCanvas(true);
      }
    };

    if (typeof idleScheduler === 'function') {
      idleHandle = idleScheduler(triggerRender);
    } else {
      timeoutHandle = window.setTimeout(triggerRender, 250);
    }

    return () => {
      cancelled = true;
      if (typeof idleCanceler === 'function' && idleHandle !== undefined) {
        idleCanceler(idleHandle);
      }
      if (timeoutHandle !== undefined) {
        window.clearTimeout(timeoutHandle);
      }
    };
  }, [isBgLoaded]);

  const toggleLanguage = () => {
    const newLang = language === 'zh' ? 'en' : 'zh';
    dispatch({ type: SETLANGUAGE, data: newLang });
  };

  const updateTitle = (value: string) => {
    setDynamicValue(value);
  };

  const canRenderStars = shouldRenderCanvas && isBgLoaded;
  const pageStyle = useMemo<React.CSSProperties>(() => {
    if (!isBgLoaded) return {};
    return {
      backgroundImage: `url(${loginBg})`,
    };
  }, [isBgLoaded]);

  return (
    <IonPage className='login-body' style={pageStyle}>
      <div className='login-img'>
        { canRenderStars ? (
          <Suspense fallback={
            <div 
              className='login-canvas-fallback' 
              aria-hidden
            />
          }>
            <StarsCanvas />
          </Suspense>
        ) : (
          <div 
            className='login-canvas-fallback' 
            aria-hidden
          />
        ) }
      </div>
      <div className='language-toggle-login' onClick={toggleLanguage}>
        {language === 'zh' ? '中文' : 'English'}
      </div>
      <div className='contents'>
        <div className='login-container'>
          <div className='login-left'>
            <div className='brand'>
              <img className='brand-logo' src='/favicon.png' alt='logo' />
              <h1 className='hero-title'>{t('login.heroTitle')}</h1>
            </div>
            <div className='hero-subtitle'>
              <div>{t('login.heroSubtitle1')}</div>
              <div>{t('login.heroSubtitle2')}</div>
            </div>
          </div>
          <div className='login-right'>
            <TransitionGroup>
              <CSSTransition
                key={ showInput }
                timeout={ 1 }
                classNames='login-fade'
                nodeRef={nodeRef}
              >
                <div ref={nodeRef} className='input-box'>
                  <div className='input-box-title'>
                    <div className='input-box-title-left'></div>
                    <div className='input-box-title-right'></div>
                    <div className='input-box-title-content'>{ titleValue }</div>
                  </div>
                  <div className='pd-10'>
                    { showInput === 'login' && (
                      <LoginInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></LoginInput>
                    ) }
                    { showInput === 'registration' && (
                      <RegistrationInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></RegistrationInput>
                    ) }
                    { showInput === 'forget' && (
                      <ForgetPasswordInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></ForgetPasswordInput>
                    ) }
                  </div>
                </div>
              </CSSTransition>
            </TransitionGroup>
          </div>
        </div>
      </div>
      <IonFooter className='footer'>
        <div className='footer-icp-box'>
          <img src="https://img.alicdn.com/tfs/TB1..50QpXXXXX7XpXXXXXXXXXX-40-40.png" alt="" />
          <a className='footer-text hover' href='https://beian.miit.gov.cn'>{t('login.icpRecord')}</a>
        </div>
        <div className='footer-text'>{t('login.copyright')}</div>
      </IonFooter>
    </IonPage>
  );
};

export default Login;
