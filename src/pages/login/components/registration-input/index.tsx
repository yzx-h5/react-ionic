import React, { useEffect, useState, useRef } from 'react';
import { get, isEmpty, throttle } from 'lodash';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router-dom';
import {
  IonButton,
  IonButtons,
  IonList,
  IonModal,
  IonHeader,
  IonText,
  IonInput,
  useIonToast,
} from '@ionic/react';
import { store } from '@/redux/store';

import './index.scss'
import { sendEmail, register } from '@/api/login';
import { useAlert } from '@/hooks/useAlert';
import { useLoading } from '@/hooks/useLoading';
import CustomInput from '@/components/custom-input';
import { SETUSERINFO, SETTOKEN } from '@/redux/type';
import { validateEmail, validatePassword } from '@/utils/validate'
import { encryptPassword } from '@/utils/common';

const RegistrationInput: React.FC<any> = ({ token, messageApi, setInputVisible, updateTitle, ...props }) => {
  const { showAlert } = useAlert();
  const { startLoading, stopLoading } = useLoading();
  const [isTouched, setTouched] = useState<boolean>(false);
  const [code, setCode] = useState<Array<any>>([]);
  const [form, setForm] = useState({
    password: '',
    confirmPassword: ''
  });
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [sessionID, setSessionID] = useState('');
  const [email, setEmail] = useState(get(store.getState(), 'config.initEmail'));
  const history = useHistory();
  const dispatch = useDispatch();
  const codeRef = useRef<any>(null);
  const [present] = useIonToast();

  useEffect(() => {
    updateTitle('REGISTER');
  }, []);

  const handleSendEmail = async () => {
    try {
      await startLoading();
      const res: any = await sendEmail({ email });
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        setIsOpen(true);
        if (codeRef.current) {
          codeRef.current.value = '';
        }
        present({
          message: `Send ${res.message}!`,
          duration: 1000,
          color: 'light',
          position: 'top',
          animated: true
        });
        setCode([]);
        setSessionID(res.data);
        return
      }
      throw new Error(res.message);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmail = throttle(handleSendEmail, 2000);

  const handleCodeChange = (value: any) => {
    value = value.toString();
    const updatedCode = [];
    for (const key of value) {
      updatedCode.push(key);
    }
    setCode(updatedCode);
  };

  const handleRegister = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      await startLoading();
      const params = {
        email,
        password: encryptPassword(form.password),
        code: code.join(''),
        sessionID
      }
      const res: any = await register(params);
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        dispatch({ type: SETTOKEN, data: res.token });
        dispatch({ type: SETUSERINFO, data: res.data });
        history.push('/dashboard');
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

  const closeModal = () => {
    setIsOpen(false);
    setWarnings([]);
  };

  const validateConfirmPassword = () => {
    if (!form.confirmPassword || !form.password || !isEmpty(warnings)) return
    if (form.confirmPassword !== form.password) {
      return 'Two passwords do not match'
    }
  };

  const disabledTerm = () => {
    return code.length !== 6 || form.confirmPassword !== form.password || !isEmpty(warnings)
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
          requiredMessage='please enter your email'
          required
          clearInput
        />
        <IonButton id='present-alert' disabled={ !isEmpty(warnings) } className='orange-btn mg-t-20' onClick={ throttledSendEmail }>
          Send email
        </IonButton>
        <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ () => setInputVisible('login') }>
          Go login
        </IonButton>
      </IonList>
      <IonModal
        className='ion-dialog'
        isOpen={ isOpen }
        onIonModalDidDismiss={ () => { closeModal() } }
        backdropDismiss={ false }
      >
        <IonHeader>
          <IonButtons slot='start'>
            <IonText >
              We have sent you 6-digit verification code to email:
              <IonText>
                <b className='range-color'> { email }</b>
              </IonText>
            </IonText>
            <IonButton color='dark' strong={ true } onClick={ () => closeModal() }>
              x
            </IonButton>
          </IonButtons>
        </IonHeader>
        <span className='mg-t-10 mg-b-10 code-label'>
          verification code:
        </span>
        <div>
          <ul className='code-ul'>
            <li>{ code[0] }</li>
            <li>{ code[1] }</li>
            <li>{ code[2] }</li>
            <li>{ code[3] }</li>
            <li>{ code[4] }</li>
            <li>{ code[5] }</li>
          </ul>
          <IonInput
            className='code-input'
            ref={ codeRef }
            maxlength={ 6 }
            onIonInput={ (e) => handleCodeChange(e.target.value) }
          />
          <CustomInput
            id='password'
            type='password'
            label='Password:'
            labelPlacement='floating'
            onInputChange={ validatePassword }
            form={ form }
            value={ form.password }
            setValue={ setForm }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
            requiredMessage='please enter your password'
            required
            clearInput
            isEye
          />
          <CustomInput
            id='confirmPassword'
            type='password'
            label='Confirm password:'
            labelPlacement='floating'
            onInputChange={ validatePassword }
            form={ form }
            value={ form.confirmPassword }
            setValue={ setForm }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
            requiredMessage='please enter your password again'
            required
            clearInput
            isEye
          />
          <span className='error-label'>{ validateConfirmPassword() }</span>
        </div>
        {/* <IonButton className='white-btn mg-t-10' fill='clear' expand='block' onClick={ throttledSendEmail }>
          Resend code
        </IonButton> */}
        <IonButton className='orange-btn mg-t-10' disabled={ disabledTerm() } onClick={ handleRegister }>OK</IonButton>
      </IonModal>
    </form>
  );
}

export default RegistrationInput;