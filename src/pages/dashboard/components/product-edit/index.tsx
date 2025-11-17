import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  IonAlert,
  IonButton,
  IonFooter,
  useIonToast
} from '@ionic/react';
import { useParams, useHistory, useLocation } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getErrorMessage } from '@/utils/errorHandler';
import RadioGroup from '@/components/radio-group';
import { update, getById } from '@/api/products';
import { getImageUrl } from '@/utils/common';
import QuillEditor from '@/components/rich-text-editor';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';
import { SETREFRESAH } from '@/redux/type';
import { VISIBILITY_OPTIONS } from '@/types/VisibilityOptions';
import ProductEditSkeleton from './components/ProductEditSkeleton';

const ProductEdit: React.FC = () => {
  const token = useSelector((state: any) => state.token);
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [imageSrc, setImageSrc] = useState<any>('');
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<any>({});
  const [describe, setDescribe] = useState<string>('');
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const history = useHistory();
  const [showPublicSaveAlert, setShowPublicSaveAlert] = useState(false);
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    if (pid) {
      // 重置状态，避免显示旧数据
      setProduct({});
      setDescribe('');
      setImageSrc('');
      setTouched(false);
      setWarnings([]);
      init();
    }
  }, [pid]);

  const init = async () => {
    try {
      setLoading(true);
      startLoading();
      const content = get(location, 'state.content');
      let data;
      if (content) {
        data = content;
      } else {
        const response = await getById({ pid });
        data = response.data;
      }
      setProduct(data);
      setDescribe(data.describe);
      setImageSrc(await getImageUrl(data.thumbnail, token));
    } catch (ex: unknown) {
      showAlert(getErrorMessage(ex));
    } finally {
      setLoading(false);
      stopLoading();
    }
  };

  const onChange = (content: string) => {
    setDescribe(content);
  };

  const updateProduct = async () => {
    try {
      setTouched(true);
      if (!isEmpty(warnings)) {
        return
      }
      setProduct({ ...product, describe })
      startLoading();
      const res = await update({ ...product, describe });
      if (get(res, 'statusCode') === 200) {
        present({
          message: get(res, 'message'),
          duration: 500,
          color: 'light',
          position: 'top',
          animated: true
        });
        dispatch({ type: SETREFRESAH, data: true });
        setTimeout(() => {
          history.goBack();

        }, 500);
      }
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

  // 处理保存确认 - 如果是公开状态则显示确认弹窗
  const handleSaveConfirm = () => {
    if (product.isPublic) {
      setShowPublicSaveAlert(true);
    } else {
      updateProduct();
    }
  };

  if (loading) {
    return <ProductEditSkeleton />;
  }

  return (
    <>
      {product.pid && <div className='edit-body'>
        <div className='edit-body-left-box'>
          <QuillEditor
            id='describe'
            className='describe-quill-editor'
            onChange={onChange}
            describe={describe}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
          >
          </QuillEditor>
          <IonFooter className='ion-padding pd-t-0'>
            <IonButton className='orange-btn' disabled={!product.productName} onClick={() => handleSaveConfirm()}>Save</IonButton>
          </IonFooter>
        </div>
        <div className='edit-body-right-box'>
          <UploadFile
            aiEnabled={true}
            acceptedFileTypes={['image/*']}
            docId={product.thumbnail}
            handleChange={updateAvatar}
            maxSize={6}
          >
          </UploadFile>
          <CustomInput
            id='pid'
            type='text'
            label='Id'
            labelPlacement='floating'
            form={product}
            value={product.pid}
            setValue={setProduct}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            disabled
          />
          <CustomInput
            id='productName'
            type='text'
            label='Title'
            labelPlacement='floating'
            form={product}
            value={product.productName}
            maxlength={20}
            setValue={setProduct}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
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
      </div>}

      {/* 公开保存确认弹窗 */}
      <IonAlert
        isOpen={showPublicSaveAlert}
        onDidDismiss={() => setShowPublicSaveAlert(false)}
        header='确认发布为公开产品'
        message='您将要把产品设置为公开状态，公开后的产品将提交审核。确认继续吗？'
        buttons={[
          {
            text: '取消',
            role: 'cancel',
            handler: () => setShowPublicSaveAlert(false)
          },
          {
            text: '确认发布',
            role: 'confirm',
            handler: () => {
              setShowPublicSaveAlert(false);
              updateProduct();
            },
          },
        ]}
      />
    </>
  );
};

export default ProductEdit;
