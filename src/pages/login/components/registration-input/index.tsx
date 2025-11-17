import React, { useEffect, useState } from 'react';
import { get, isEmpty, throttle } from 'lodash';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import {
  IonButton,
  IonList,
  useIonToast,
} from '@ionic/react';
import { useTranslation } from 'react-i18next';
import { store } from '@/redux/store';

import './index.scss'
import { sendEmail, register } from '@/api/login';
import { useAlert } from '@/hooks/useAlert';
import { useLoading } from '@/hooks/useLoading';
import { getErrorMessage } from '@/utils/errorHandler';
import CustomInput from '@/components/custom-input';
import VerificationModal from '@/components/verification-modal';
import { SETUSERINFO, SETTOKEN, SETROUTES } from '@/redux/type';
import { validateEmail } from '@/utils/validate';
import { getFirstAccessibleRoute } from '@/utils/routeUtils';

const RegistrationInput: React.FC<any> = ({ token, messageApi, setInputVisible, updateTitle, ...props }) => {
  const { showAlert } = useAlert();
  const { startLoading, stopLoading } = useLoading();
  const [isTouched, setTouched] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [sessionID, setSessionID] = useState('');
  const [email, setEmail] = useState<string>(get(store.getState(), 'config.initEmail', ''));
  const history = useHistory();
  const dispatch = useDispatch();
  const [present] = useIonToast();
  const { t } = useTranslation();

  useEffect(() => {
    updateTitle(t('login.registerTitle'));
  }, [t, updateTitle]);

  const handleSendEmail = async () => {
    try {
      await startLoading();
      const res: any = await sendEmail({ email });
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        setIsOpen(true);
        present({
          message: t('login.sendSuccess'),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setCode('');
        setSessionID(res.data);
        return
      }
      throw new Error(res.message);
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmail = throttle(handleSendEmail, 2000);

  const handleCodeChange = (value: string) => {
    setCode(value);
  };

  const handleRegister = async (params: any) => {
    try {
      await startLoading();
      const res: any = await register(params);
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        dispatch({ type: SETTOKEN, data: res.token });
        dispatch({ type: SETUSERINFO, data: res.data });
        
        // 存储routes数据
        const serverRoutes = get(res, 'data.routes', []);
        if (serverRoutes) {
          dispatch({ type: SETROUTES, data: serverRoutes });
        }
        
        // 智能路由跳转：优先跳转到 /dashboard/stats，如果没有权限则跳转到用户有权限的第一个路由
        const defaultRoute = '/dashboard/stats';
        const validPaths = serverRoutes.flatMap((route: any) => {
          const paths = [route.path];
          if (route.children) {
            paths.push(...route.children.map((child: any) => child.path));
          }
          return paths;
        }).filter(Boolean);
        
        const targetRoute = validPaths.includes(defaultRoute) 
          ? defaultRoute 
          : getFirstAccessibleRoute(serverRoutes) || '/dashboard';
        
        history.push(targetRoute);
        return
      }
      throw new Error(res.message);
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  };

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return
    }
    if (!isEmpty(warnings.filter(item => item.id === data.id))) {
      setWarnings([]);
    }
  };

  const closeModal = () => {
    setIsOpen(false);
    setCode('');
    setWarnings([]);
  };

  return (
    <form>
      <IonList>
        <CustomInput
          id='email'
          type='email'
          label={t('user.email')}
          labelPlacement='floating'
          onInputChange={ validateEmail }
          value={ email }
          setValue={ setEmail }
          setTouched={ setTouched }
          handleWarningData={ handleWarningData }
          isTouched={ isTouched }
          requiredMessage={t('user.pleaseEnterEmail')}
          required
          clearInput
        />
        <IonButton id='present-alert' disabled={ !isEmpty(warnings) } className='orange-btn mg-t-20' onClick={ throttledSendEmail }>
          {t('login.sendEmail')}
        </IonButton>
        <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setInputVisible('login') }>
          {t('login.goLogin')}
        </IonButton>
      </IonList>
      <VerificationModal
        isOpen={isOpen}
        onClose={closeModal}
        email={email}
        sessionID={sessionID}
        onSubmit={handleRegister}
        type="register"
        code={code}
        onCodeChange={handleCodeChange}
      />
    </form>
  );
}

export default RegistrationInput;