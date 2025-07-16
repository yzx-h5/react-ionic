import React, { useEffect, useState } from 'react';
import { get, isEmpty, throttle } from 'lodash';
import {
  IonButton,
  IonList,
  useIonToast,
} from '@ionic/react';
import { store } from '@/redux/store';

import './index.scss'
import { sendEmail, retrievePassword } from '@/api/login';
import { useAlert } from '@/hooks/useAlert';
import { useLoading } from '@/hooks/useLoading';
import CustomInput from '@/components/custom-input';
import VerificationModal from '@/components/verification-modal';
import { validateEmail } from '@/utils/validate'

const ForgetPasswordInput: React.FC<any> = ({ token, messageApi, setInputVisible, updateTitle, ...props }) => {
  const { showAlert } = useAlert();
  const { startLoading, stopLoading } = useLoading();
  const [isTouched, setTouched] = useState<boolean>(false);
  const [code, setCode] = useState<string>('');
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [sessionID, setSessionID] = useState('');
  const [email, setEmail] = useState(get(store.getState(), 'config.initEmail'));
  const [present] = useIonToast();

  useEffect(() => {
    updateTitle('RESET');
  }, []);

  const handleSendEmail = async () => {
    try {
      await startLoading();
      const res: any = await sendEmail({ email });
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        setIsOpen(true);
        present({
          message: `Send ${res.message}!`,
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
    }
  };

  const throttledSendEmail = throttle(handleSendEmail, 2000);

  const handleCodeChange = (value: string) => {
    setCode(value);
  };

  const handleRetrieve = async (params: any) => {
    try {
      await startLoading();
      const res: any = await retrievePassword(params);
      const statusCode = get(res, 'statusCode');
      if (statusCode === 200) {
        showAlert('密码已修改');
        setInputVisible('login');
        setIsOpen(false);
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
    setCode('');
    setWarnings([]);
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
      
      <VerificationModal
        isOpen={isOpen}
        onClose={closeModal}
        email={email}
        sessionID={sessionID}
        onSubmit={handleRetrieve}
        type="forget"
        code={code}
        onCodeChange={handleCodeChange}
      />
    </form>
  );
}

export default ForgetPasswordInput;