import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import { get, isEmpty } from 'lodash';
import { IonButton, IonList, useIonToast } from '@ionic/react';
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

  useEffect(() => {
    updateTitle('LOGIN');
  }, []);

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
        
        // 存储routes数据，并注入 Three 游戏菜单项（若后端未提供）
        const serverRoutes = get(res, 'data.routes', []);
        const existsThreeGame = (() => {
          const walk = (items: any[]): boolean => {
            for (const it of items || []) {
              if (get(it, 'path') === '/dashboard/three-game') {
                return true;
              }
              if (it.children && walk(it.children)) {
                return true;
              }
            }
            return false;
          };
          return walk(serverRoutes);
        })();

        const routesWithThree = existsThreeGame
          ? serverRoutes
          : [
              ...serverRoutes,
              { title: 'Three 游戏', path: '/dashboard/three-game', icon: 'gameControllerOutline' }
            ];

        dispatch({ type: SETROUTES, data: routesWithThree });

        const apiConfigRes: any = await findAllApi();
        
        if (get(apiConfigRes, 'statusCode') === 200) {
          dispatch({ type: SETAPICONFIGS, data: get(apiConfigRes, 'data.records', []) });
        } else {
          throw new Error(apiConfigRes.message);
        }
        present({
          message: `Hello ${get(res, 'data.realName')}!`,
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        history.push('/dashboard/stats');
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
          label='Email'
          labelPlacement='floating'
          onInputChange={ validateEmail }
          value={ email }
          setValue={ setEmail }
          setTouched={ setTouched }
          handleWarningData={ handleWarningData }
          isTouched={ isTouched }
          requiredMessage='please enter your email address'
          required
          clearInput
        />

        <CustomInput
          id='password'
          type='password'
          label='Password'
          labelPlacement='floating'
          onInputChange={ validatePassword }
          value={ password }
          setValue={ setPassword }
          setTouched={ setTouched }
          handleWarningData={ handleWarningData }
          isTouched={ isTouched }
          requiredMessage='please enter your password'
          required
          clearInput
          isEye
        />
        <div className='forgot-password-box'><a onClick={ () => setInputVisible('forget') }>Forget the password?</a></div>
        <IonButton className='orange-btn mg-t-20' disabled={ !isEmpty(warnings) } onClick={ handleLogin }>
          Login
        </IonButton>
        <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setInputVisible('registration') }>
          Register
        </IonButton>
      </IonList>
    </form>
  );
}

export default LoginInput;