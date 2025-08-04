import React, { useState, useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { CSSTransition, TransitionGroup } from 'react-transition-group';
import { IonPage, IonFooter } from '@ionic/react';

import './index.scss';
import LoginInput from './components/login-input';
import RegistrationInput from './components/registration-input';
import ForgetPasswordInput from './components/forget-password-input';
import { StarsCanvas } from '@/components/canvas';
import { fetchConfig } from '@/api/apollo';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { SETCONFIG } from '@/redux/type';

const Login: React.FC = () => {
  const [titleValue, setDynamicValue] = useState('Login to Nest-ionic');
  const [showInput, setInputVisible] = useState('login');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const dispatch = useDispatch();
  const nodeRef = useRef<HTMLDivElement>(null);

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
      <div className='contents'>
        <div className='login-logo'></div>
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
