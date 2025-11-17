import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  IonFooter,
  IonButton,
  IonAlert,
  IonIcon,
  IonSpinner,
} from '@ionic/react';
import { sparkles } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getErrorMessage } from '@/utils/errorHandler';
import RadioGroup from '@/components/radio-group';
import { create } from '@/api/products';
import QuillEditor from '@/components/rich-text-editor';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';
import { SETREFRESAH } from '@/redux/type';
import { VISIBILITY_OPTIONS } from '@/types/VisibilityOptions';
import { completions } from '@/api/ai';

const ProductCreate: React.FC = () => {
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<any>({
    pid: BigInt(Date.now()).toString(),
    productName: '',
    describe: '',
    isPublic: false,
  });
  const [describe, setDescribe] = useState<string>('');
  const [thumbnail, setThumbnail] = useState<string>('');
  const history = useHistory();
  const dispatch = useDispatch();
  const [showPublicCreateAlert, setShowPublicCreateAlert] = useState(false);
  const [isGeneratingArticle, setIsGeneratingArticle] = useState<boolean>(false);

  useEffect(() => {
  }, []);

  const onChange = (content: string) => {
    setDescribe(content);
  };

  const createProduct = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      setProduct({ ...product, describe })
      startLoading();
      const res = await create({ ...product, describe });
      if (get(res, 'statusCode') === 200) {
        history.goBack();
        dispatch({ type: SETREFRESAH, data: true });
        return
      }
      throw new Error(get(res, 'message'));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      stopLoading();
    }
  }

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return
    }
    if (!isEmpty(warnings.filter(item => item.id === data.id))) {
      setWarnings([]);
    }
  };

  const updateAvatar = (docId: string) => {
    setProduct({ ...product, thumbnail: docId })
  };

  // 处理创建确认 - 如果是公开状态则显示确认弹窗
  const handleCreateConfirm = () => {
    if (product.isPublic) {
      setShowPublicCreateAlert(true);
    } else {
      createProduct();
    }
  };

  // AI生成文章
  const handleGenerateArticle = async () => {
    if (!product.productName || isGeneratingArticle) return;
    
    try {
      setIsGeneratingArticle(true);
      const response = await completions([
        {
          role: 'user',
          content: `请根据以下标题生成一篇详细的文章：${product.productName}。包含适当的段落、标题等格式。`
        }
      ]);

      if (!response.body) {
        throw new Error('生成失败');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let generatedContent = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim());

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content;
              if (content) {
                generatedContent += content;
                setDescribe(generatedContent);
              }
            } catch (e) {}
          }
        }
      }

      if (!generatedContent) {
        throw new Error('生成内容为空');
      }
    } catch (error: any) {
      showAlert(get(error, 'message', '生成失败，请稍后重试'));
    } finally {
      setIsGeneratingArticle(false);
    }
  };

  return (
    <>
      <div className='create-body'>
        <div className='create-body-left-box'>
          <QuillEditor
            id='describe'
            className='describe-quill-editor'
            onChange={ onChange }
            describe={ describe }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
          >
          </QuillEditor>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={ !product.productName } onClick={ () => handleCreateConfirm() }>OK</IonButton>
          </IonFooter>
        </div>
        <div className='create-body-right-box'>
          <UploadFile
            aiEnabled={true}
            acceptedFileTypes={['image/*']}
            docId={ thumbnail }
            handleChange={ updateAvatar }
            maxSize={ 6 }
          >
          </UploadFile>
          <CustomInput
            id='pid'
            type='number'
            label='Id'
            labelPlacement='floating'
            form={ product }
            value={ product.pid }
            setValue={ setProduct }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
            required
            clearInput
            disabled
          />
          <CustomInput
            id='productName'
            type='text'
            label='Title'
            maxlength={ 15 }
            labelPlacement='floating'
            form={ product }
            value={ product.productName }
            setValue={ setProduct }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
            requiredMessage='Please enter your title'
            required
            clearInput
          />

          <div className='ai-generate-article-bar'>
            <IonButton
              className='ai-generate-article-button'
              color='primary'
              size='small'
              expand='block'
              onClick={handleGenerateArticle}
              disabled={!product.productName || isGeneratingArticle}
            >
              {isGeneratingArticle ? (
                <>
                  <IonSpinner name='dots' className='ai-generate-spinner' />
                  生成中
                </>
              ) : (
                <>
                  <IonIcon slot='start' icon={sparkles} />
                  AI生成文章
                </>
              )}
            </IonButton>
          </div>

          <RadioGroup
            label="可见性"
            required={ true }
            value={ product.isPublic ? 'true' : 'false' }
            onChange={ (value) => setProduct({ ...product, isPublic: value === 'true' }) }
            options={ VISIBILITY_OPTIONS }
          />
        </div>
      </div>

      {/* 公开创建确认弹窗 */ }
      <IonAlert
        isOpen={ showPublicCreateAlert }
        onDidDismiss={ () => setShowPublicCreateAlert(false) }
        header='确认创建公开产品'
        message='您将要创建一个公开产品，公开产品创建后将提交审核。确认继续吗？'
        buttons={ [
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowPublicCreateAlert(false)
          },
          {
            text: '确认创建',
            role: 'confirm',
            handler: () => {
              setShowPublicCreateAlert(false);
              createProduct();
            },
          },
        ] }
      />
    </>
  );
};

export default ProductCreate;
