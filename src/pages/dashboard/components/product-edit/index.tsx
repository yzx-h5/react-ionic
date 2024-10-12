import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import {
  IonFooter,
  IonButton,
} from '@ionic/react';
import { useParams } from 'react-router-dom';

import './index.scss';
import { useLoading } from '@/hooks/useLoading';
import { useAlert } from '@/hooks/useAlert';
import { getById, update } from '@/api/products';
import QuillEditor from '@/components/rich-text-editor';
import CustomInput from '@/components/custom-input';

const ProductEdit: React.FC = () => {
  const [isTouched, setTouched] = useState<boolean>(false);
  const [warnings, setWarnings] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(true);
  const { startLoading, stopLoading } = useLoading();
  const { showAlert } = useAlert();
  const [product, setProduct] = useState<any>({});
  const [describe, setDescribe] = useState<string>('');
  const history = useHistory();
  const { pid } = useParams<any>();

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    try {
      startLoading();
      setLoading(true);
      const { data } = await getById({ pid });
      setProduct(data);
      setDescribe(data.describe);
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
    } finally {
      stopLoading();
      setLoading(false);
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
        history.push('/dashboard', { refresh: true });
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

  return (
    <>
      { !loading && <div className='edit-body'>
        <CustomInput
          id='productName'
          type='text'
          label='productName'
          form={ product }
          value={ product.productName }
          setValue={ setProduct }
          setTouched={ setTouched }
          handleWarningData={ handleWarningData }
          isTouched={ isTouched }
          requiredMassage='Please enter your product name'
          required
          clearInput
        />
        <QuillEditor
          onChange={ onChange }
          describe={ describe }
        >
        </QuillEditor>
      </div> }
      { !loading &&  <IonFooter className='ion-padding pd-t-0'>
        <IonButton className='orange-btn' disabled={ !isEmpty(warnings) } onClick={ () => updateProduct() }>确定修改</IonButton>
      </IonFooter>
      }
    </>
  );
};

export default ProductEdit;
