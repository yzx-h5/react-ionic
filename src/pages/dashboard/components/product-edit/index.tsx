import { get, isEmpty } from 'lodash';
import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  IonAlert,
  IonButton,
  IonFooter,
  useIonToast,
  IonSkeletonText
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
import { VISIBILITY_OPTIONS } from '@/types/VisibilityOptions';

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
    init();
  }, []);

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
    } catch (ex: any) {
      showAlert(get(ex, 'response.data.message', ex));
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

  // 处理保存确认 - 如果是公开状态则显示确认弹窗
  const handleSaveConfirm = () => {
    if (product.isPublic) {
      setShowPublicSaveAlert(true);
    } else {
      updateProduct();
    }
  };

  // 骨架屏组件
  if (loading) {
    return (
      <div className='edit-body skeleton-product-edit'>
        <div className='edit-body-left-box'>
          {/* 富文本编辑器骨架屏 */}
          <div className='skeleton-editor'>
            {/* 工具栏骨架屏 */}
            <div className='skeleton-toolbar'>
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
              <IonSkeletonText animated style={{ width: '1px', height: '24px', marginRight: '8px' }} />
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
              <IonSkeletonText animated style={{ width: '30px', height: '30px', marginRight: '8px', borderRadius: '4px' }} />
            </div>
            {/* 内容区域骨架屏 */}
            <div className='skeleton-editor-content'>
              <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '95%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '98%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '90%', height: '16px', marginBottom: '20px' }} />
              
              <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '92%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '96%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '88%', height: '16px', marginBottom: '20px' }} />
              
              <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '93%', height: '16px', marginBottom: '12px' }} />
              <IonSkeletonText animated style={{ width: '97%', height: '16px', marginBottom: '12px' }} />
            </div>
          </div>
          {/* 保存按钮骨架屏 */}
          <IonFooter className='ion-padding pd-t-0'>
            <IonSkeletonText animated style={{ width: '100%', height: '44px', borderRadius: '4px' }} />
          </IonFooter>
        </div>
        <div className='edit-body-right-box'>
          {/* 上传组件骨架屏 */}
          <div className='skeleton-upload-box'>
            <IonSkeletonText animated style={{ width: '100%', height: '200px', borderRadius: '8px' }} />
          </div>
          {/* ID 输入框骨架屏 */}
          <div className='skeleton-input-box'>
            <IonSkeletonText animated style={{ width: '40px', height: '12px', marginBottom: '8px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '48px', borderRadius: '4px' }} />
          </div>
          {/* 标题输入框骨架屏 */}
          <div className='skeleton-input-box'>
            <IonSkeletonText animated style={{ width: '50px', height: '12px', marginBottom: '8px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '48px', borderRadius: '4px' }} />
          </div>
          {/* 可见性单选框骨架屏 */}
          <div className='skeleton-radio-box'>
            <IonSkeletonText animated style={{ width: '60px', height: '14px', marginBottom: '12px' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <IonSkeletonText animated style={{ width: '100px', height: '20px' }} />
              <IonSkeletonText animated style={{ width: '100px', height: '20px' }} />
            </div>
          </div>
        </div>
      </div>
    );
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
