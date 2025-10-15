import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { get, isEmpty } from 'lodash';
import { IonButton, IonList, useIonToast } from '@ionic/react';
import { useTranslation } from 'react-i18next';
import { store } from '@/redux/store';

import './index.scss'
import { login } from '@/api/login';
import { findAllApi } from '@/api/api';
import { useAlert } from '@/hooks/useAlert';
import { useLoading } from '@/hooks/useLoading';
import CustomInput from '@/components/custom-input';
import { SETUSERINFO, SETTOKEN, SETAPICONFIGS, SETROUTES } from '@/redux/type';
import { validatePassword, validateEmail } from '@/utils/validate'
import { encryptPassword } from '@/utils/common';
import { getFirstAccessibleRoute } from '@/utils/routeUtils';

const LoginInput: React.FC<any> = ({ token, messageApi, setInputVisible, updateTitle, ...props }) => {
  const { showAlert } = useAlert();
  const { startLoading, stopLoading } = useLoading();
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [email, setEmail] = useState(get(store.getState(), 'config.initEmail', '317980448@qq.com'));
  const [password, setPassword] = useState<string>(get(store.getState(), 'config.initPassword', '111111'));
  const [present] = useIonToast();
  const history = useHistory();
  const dispatch = useDispatch();
  const { t } = useTranslation();

  useEffect(() => {
    updateTitle(t('login.loginTitle'));
  }, [t, updateTitle]);

  const handleLogin = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      await startLoading();
      const res: any = await login({ email, password: encryptPassword(password) });
      const statusCode = get(res, 'statusCode');

      if (statusCode === 200) {
        dispatch({ type: SETTOKEN, data: res.token });
        dispatch({ type: SETUSERINFO, data: res.data });

        const serverRoutes = get(res, 'data.routes', []);
        dispatch({ type: SETROUTES, data: serverRoutes });

        const apiConfigRes: any = await findAllApi();
        
        if (get(apiConfigRes, 'statusCode') === 200) {
          dispatch({ type: SETAPICONFIGS, data: get(apiConfigRes, 'data.records', []) });
        } else {
          throw new Error(apiConfigRes.message);
        }
        present({
          message: t('login.welcomeMessage', { name: get(res, 'data.realName') }),
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        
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
          : getFirstAccessibleRoute(serverRoutes);
        
        history.push(targetRoute || '/dashboard');
        return
      }
      throw new Error(res.message);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

        <CustomInput
          id='password'
          type='password'
          label={t('user.password')}
          labelPlacement='floating'
          onInputChange={ validatePassword }
          value={ password }
          setValue={ setPassword }
          setTouched={ setTouched }
          handleWarningData={ handleWarningData }
          isTouched={ isTouched }
          requiredMessage={t('user.pleaseEnterPassword')}
          required
          clearInput
          isEye
        />
        <div className='forgot-password-box'><a onClick={ () => setInputVisible('forget') }>{t('login.forgotPassword')}</a></div>
        <IonButton className='orange-btn mg-t-20' disabled={ !isEmpty(warnings) } onClick={ handleLogin }>
          {t('login.signIn')}
        </IonButton>
        <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setInputVisible('registration') }>
          {t('login.register')}
        </IonButton>
      </IonList>
    </form>
  );
}

export default LoginInput;