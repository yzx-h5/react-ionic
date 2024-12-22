import { isEmpty } from 'lodash';
import React, { useState } from 'react';
import moment from 'moment';
import { IonButton, IonContent, IonTextarea } from '@ionic/react';

import './index.scss';
import { useAlert } from '@/hooks/useAlert';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';

const Base64ToPDF: React.FC = () => {
  const [base64Data, setBase64Data] = useState<string>('');
  const [isTouched, setTouched] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>(moment().format('YYYY-MM-DD-HH-mm'));
  const [warnings, setWarnings] = useState<Array<{ id?: string, message?: string }>>([]);
  const { showAlert } = useAlert();

  const convertBase64ToBlob = (base64: string): Blob | null => {
    try {
      const byteCharacters = atob(base64);
      const byteNumbers = Array.from(byteCharacters).map(char => char.charCodeAt(0));
      return new Blob([new Uint8Array(byteNumbers)], { type: 'application/pdf' });
    } catch {
      showAlert('Invalid Base64');
      return null;
    }
  };

  const handleDownloadPDF = () => {
    setTouched(true);
    if (!isEmpty(warnings)) {
      return
    }
    const blob = convertBase64ToBlob(base64Data);
    if (blob) {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${fileName || 'document'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleViewPDF = () => {
    const blob = convertBase64ToBlob(base64Data);
    if (blob) {
      const url = URL.createObjectURL(blob);
      window.open(url);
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

  const handleChange = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = (reader.result as string).replace(/^data:.*;base64,/, '');
      setBase64Data(base64String);
    };
    reader.onerror = (error: any) => {
      showAlert(error.message);
    };
    reader.readAsDataURL(file);
  };

  return (
    <IonContent className='ion-padding list-box'>
      <div className='pdf-body'>
        <div className='pdf-body-left-box'>
          <div className='input-group'>
            <IonTextarea
              mode='md'
              fill='outline'
              value={ base64Data }
              onIonInput={ (e) => setBase64Data(e.detail.value as string) }
              placeholder='please enter a base64'
            />
          </div>
          <div className='button-group'>
            <IonButton className='orange-btn mg-r-10 mg-t-10' disabled={ !isEmpty(warnings) || !base64Data } onClick={ handleDownloadPDF }>
              Download
            </IonButton>
            <IonButton className='white-btn mg-t-10' fill='clear' disabled={ !isEmpty(warnings) || !base64Data } expand='block' onClick={ handleViewPDF }>
              View
            </IonButton>
          </div>
        </div>
        <div className='pdf-body-right-box'>
          <UploadFile
            handleChange={ handleChange }
            maxSize={ 99999 }
            fileTypes={ ['pdf'] }
            isStored={ false }
            footLabel='拖拽pdf到这里，或点击选择pdf'
            type='pdf'
          >
          </UploadFile>
          <CustomInput
            id='fileName'
            type='text'
            mode='md'
            fill='outline'
            label='File Name'
            labelPlacement='floating'
            className='mg-t-10'
            value={ fileName }
            setValue={ setFileName }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
            required
            clearInput
            requiredMessage='please enter a file name'
          />
        </div>
      </div>
    </IonContent>
  );
};

export default Base64ToPDF;
