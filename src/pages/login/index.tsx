import React, { useState, useEffect } from 'react';
import { IonPage, IonFooter } from '@ionic/react';

import LoginInput from './components/login-input';
import RegistrationInput from './components/registration-input';
import ForgetPasswordInput from './components/forget-password-input';
import {
  StarsCanvas,
} from "@/components/canvas";
import './index.scss';

const Login: React.FC = () => {
  const [titleValue, setDynamicValue] = useState("Login to FWD Smart");
  const [showInput, setInputVisible] = useState('login');
  const updateTitle = (value: string) => {
    setDynamicValue(value);
  };
  
  return (
    <IonPage className='login-body'>
      <div className='login-img'>
       <StarsCanvas />
      </div>
      <div className='contents'>
          <div className='login-logo'>
          </div>
          <div className='input-box'>
          <div className='input-box-title'>
            <div className='input-box-title-left'></div>
            <div className='input-box-title-right'></div>
            <div className='input-box-title-content'>{ titleValue }</div>
          </div>
          { (showInput === 'login') && (
            <LoginInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></LoginInput>
          ) }
          { (showInput === 'registration') && (
            <RegistrationInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></RegistrationInput>
          ) }
         { (showInput === 'forget') && (
            <ForgetPasswordInput updateTitle={ updateTitle } setInputVisible={ setInputVisible }></ForgetPasswordInput>
          ) }
          </div>
      </div>
      <IonFooter className='footer'>
        <div className='footer-icp-box'>
          <img src="https://img.alicdn.com/tfs/TB1..50QpXXXXX7XpXXXXXXXXXX-40-40.png" alt=""/>
          <a className='footer-text hover' href='https://beian.miit.gov.cn'>桂ICP备2024046207号</a>
        </div>
        <div className='footer-text'>
          ©2024
        </div>
      </IonFooter>
    </IonPage>
  );
};

export default Login;
