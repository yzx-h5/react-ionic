import { isEmpty } from 'lodash';
import React, { useState } from 'react';
import moment from 'moment';
import { IonButton, IonTextarea, IonSpinner } from '@ionic/react';

import './index.scss';
import { useAlert } from '@/hooks/useAlert';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';
import PdfTextViewer from '@/components/pdf-text-viewer';
import { extractPdfText } from '@/api/upload';

import { TextResult, ColorStatistics, PdfExtractResponse } from '@/types/PdfTextViewer';

const Base64ToPDF: React.FC = () => {
  const [base64Data, setBase64Data] = useState<string>('');
  const [isTouched, setTouched] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>(moment().format('YYYY-MM-DD-HH-mm'));
  const [warnings, setWarnings] = useState<Array<{ id?: string, message?: string }>>([]);
  const [extractedText, setExtractedText] = useState<TextResult[]>([]);
  const [colorStatistics, setColorStatistics] = useState<ColorStatistics | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const { showAlert } = useAlert();

  const convertBase64ToBlob = (base64: string): Blob | null => {
    try {
      const base64Regex = /^data:application\/pdf;base64,/;
      const cleanBase64 = base64.replace(base64Regex, '');
      const byteCharacters = atob(cleanBase64);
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
    setCurrentFile(file);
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

  const handleExtractText = async () => {
    if (!currentFile && !base64Data) {
      showAlert('请先上传 PDF 文件');
      return;
    }

    setIsExtracting(true);
    try {
      let fileToExtract: File;
      
      if (currentFile) {
        fileToExtract = currentFile;
      } else {
        // 如果只有 base64，转换为 File 对象
        const blob = convertBase64ToBlob(base64Data);
        if (!blob) {
          return;
        }
        fileToExtract = new File([blob], `${fileName}.pdf`, { type: 'application/pdf' });
      }

      const result: PdfExtractResponse = await extractPdfText(fileToExtract);
      
      if (result && result.data && result.data.textResults) {
        setExtractedText(result.data.textResults);
        setColorStatistics(result.data.colorStatistics);
        setIsModalOpen(true);
      } else {
        showAlert('提取内容失败，返回数据格式不正确');
      }
    } catch (error: any) {
      showAlert(error.message || '提取 PDF 内容失败');
    } finally {
      setIsExtracting(false);
    }
  };


  return (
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
        <IonButton className='orange-btn mg-t-10' disabled={ !base64Data || isExtracting } onClick={ handleExtractText }>
            { isExtracting ? <IonSpinner name="crescent" /> : '提取内容' }
          </IonButton>
          <IonButton className='orange-btn mg-r-10 mg-t-10' disabled={ !isEmpty(warnings) || !base64Data } onClick={ handleDownloadPDF }>
            Download
          </IonButton>
          <IonButton className='white-btn mg-r-10 mg-t-10' fill='clear' disabled={ !isEmpty(warnings) || !base64Data } expand='block' onClick={ handleViewPDF }>
            View
          </IonButton>
 
        </div>
      </div>
      <div className='pdf-body-right-box'>
        <UploadFile
          localOnly = { true }
          docId={ base64Data }
          handleChange={ handleChange }
          maxSize={ 99999 }
          acceptedFileTypes={['.pdf']}
          footLabel='拖拽pdf到这里，或点击选择pdf'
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

      <PdfTextViewer
        isOpen={isModalOpen}
        textResults={extractedText}
        colorStatistics={colorStatistics}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default Base64ToPDF;
