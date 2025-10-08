import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { IonPage, IonFooter } from '@ionic/react';
import { useTranslation } from 'react-i18next';

import './index.scss';
import LoginInput from './components/login-input';
import RegistrationInput from './components/registration-input';
import ForgetPasswordInput from './components/forget-password-input';
import { StarsCanvas } from '@/components/canvas';
import { fetchConfig } from '@/api/apollo';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { SETCONFIG, SETLANGUAGE } from '@/redux/type';

const Login: React.FC = () => {
  const [titleValue, setDynamicValue] = useState('Login to Nest-ionic');
  const [showInput, setInputVisible] = useState('login');
  const language = useSelector((state: any) => state.language);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const dispatch = useDispatch();
  const nodeRef = useRef<HTMLDivElement>(null);
  const { t, i18n } = useTranslation();

  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language, i18n]);

  const toggleLanguage = () => {
    const newLang = language === 'zh' ? 'en' : 'zh';
    dispatch({ type: SETLANGUAGE, data: newLang });
  };

  const updateTitle = (value: string) => {
    setDynamicValue(value);
  };

  // useEffect(() => {
  //   init();
  // }, []);

  const init = async () => {
    try {
      startLoading();
      await fetchConfig()
        .then((config) => {
          dispatch({ type: SETCONFIG, data: config });
        })
        .catch((err) => {
          console.info('err', err.message);
        });
    } catch (ex: any) {
      showAlert(ex);
    } finally {
      stopLoading();
    }
  };

  return (
    <IonPage className='login-body'>
      <div className='login-img'>
        <StarsCanvas />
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
          <a className='footer-text hover' href='https://beian.miit.gov.cn'>桂ICP备2024046207号</a>
        </div>
        <div className='footer-text'>©2024</div>
      </IonFooter>
    </IonPage>
  );
};

export default Login;
