import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  IonFooter,
  IonButton,
  IonLabel,
  IonAlert,
} from '@ionic/react';
import { useHistory } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import RadioGroup from '@/components/radio-group';
import { create } from '@/api/products';
import QuillEditor from '@/components/rich-text-editor';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';
import { SETREFRESAH } from '@/redux/type';

// Radio Group 选项定义
const VISIBILITY_OPTIONS = [
  { value: 'false', label: '私密' },
  { value: 'true', label: '公开' }
];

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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

  const handleIsPublicChange = (e: CustomEvent) => {
    setProduct({ ...product, isPublic: e.detail.value === 'true' });
  };

  // 处理创建确认 - 如果是公开状态则显示确认弹窗
  const handleCreateConfirm = () => {
    if (product.isPublic) {
      setShowPublicCreateAlert(true);
    } else {
      createProduct();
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
            requiredMessage='Please enter product describe'
            required
          >
          </QuillEditor>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={ !isEmpty(warnings) || !describe } onClick={ () => handleCreateConfirm() }>OK</IonButton>
          </IonFooter>
        </div>
        <div className='create-body-right-box'>
          <UploadFile
            image={ thumbnail }
            handleChange={ updateAvatar }
            maxSize={ 6 }
            fileTypes={ ['images'] }
            enableAiGeneration = { true }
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
          
          <RadioGroup
            label="可见性"
            required={true}
            value={product.isPublic ? 'true' : 'false'}
            onChange={(value) => setProduct({ ...product, isPublic: value === 'true' })}
            options={VISIBILITY_OPTIONS}
          />
        </div>
      </div>

      {/* 公开创建确认弹窗 */}
      <IonAlert
        isOpen={showPublicCreateAlert}
        onDidDismiss={() => setShowPublicCreateAlert(false)}
        header='确认创建公开产品'
        message='您将要创建一个公开产品，公开产品创建后将提交审核。确认继续吗？'
        buttons={[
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
        ]}
      />
    </>
  );
};

export default ProductCreate;
