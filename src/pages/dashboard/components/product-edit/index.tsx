import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  IonFooter,
  IonButton,
  IonLabel,
  useIonToast
} from '@ionic/react';
import { useParams, useHistory, useLocation } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import RadioGroup from '@/components/radio-group';
import { update, getById } from '@/api/products';
import { getImageUrl } from '@/utils/common';
import QuillEditor from '@/components/rich-text-editor';
import CustomInput from '@/components/custom-input';
import UploadFile from '@/components/upload-file';
import { SETREFRESAH } from '@/redux/type';

// Radio Group 选项定义
const VISIBILITY_OPTIONS = [
  { value: 'false', label: '私密' },
  { value: 'true', label: '公开' }
];

const ProductEdit: React.FC = () => {
  const token = useSelector((state: any) => state.token);
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [imageSrc, setImageSrc] = useState<any>('');
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<any>({});
  const [describe, setDescribe] = useState<string>('');
  const { pid } = useParams<any>();
  const [present] = useIonToast();
  const history = useHistory();
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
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

  return (
    <>
      { product.pid && <div className='edit-body'>
        <div className='edit-body-left-box'>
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
            <IonButton className='orange-btn' disabled={ !isEmpty(warnings) || !describe } onClick={ () => updateProduct() }>Save</IonButton>
          </IonFooter>
        </div>
        <div className='edit-body-right-box'>
          <UploadFile
            image={ imageSrc }
            docId={ product.thumbnail }
            handleChange={ updateAvatar }
            maxSize={ 6 }
            fileTypes={ ['images'] }
          >
          </UploadFile>
          <CustomInput
            id='pid'
            type='text'
            label='Id'
            labelPlacement='floating'
            form={ product }
            value={ product.pid }
            setValue={ setProduct }
            setTouched={ setTouched }
            handleWarningData={ handleWarningData }
            isTouched={ isTouched }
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
      </div> }
    </>
  );
};

export default ProductEdit;
