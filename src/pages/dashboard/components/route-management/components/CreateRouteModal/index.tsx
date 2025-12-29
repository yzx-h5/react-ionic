import React from 'react';
import { IonModal, IonContent, IonFooter, IonButton } from '@ionic/react';
import CustomInput from '@/components/custom-input';
import Toggle from '@/components/toggle';
import { WarningData } from '@/redux/types';
import './index.scss';

interface CreateRouteModalProps {
  isOpen: boolean;
  onClose: () => void;
  formData: {
    _id?: string;
    id?: string;
    uid?: string;
    title?: string;
    path?: string;
    componentPath?: string;
    icon?: string;
    parentId?: string;
    level?: number | string;
    order?: number | string;
    isActive?: boolean;
  };
  setFormData: (data: any) => void;
  isTouched: boolean;
  setTouched: (touched: boolean) => void;
  handleSetFormData: (value: string | Record<string, unknown> | null | undefined) => void;
  handleWarningData: (data: WarningData) => void;
  onCreate: () => void;
}

const CreateRouteModal: React.FC<CreateRouteModalProps> = ({
  isOpen,
  onClose,
  formData,
  setFormData,
  isTouched,
  setTouched,
  handleSetFormData,
  handleWarningData,
  onCreate
}) => {
  const handleClose = () => {
    onClose();
  };

  const isFormValid = () => {
    return !!(
      formData.id?.trim() &&
      formData.title?.trim() &&
      formData.path?.trim() &&
      formData.componentPath?.trim()
    );
  };

  return (
    <IonModal className='route-modal' isOpen={isOpen} onDidDismiss={handleClose}>
      <IonContent className='ion-padding'>
        <div className='route-input-box'>
          <h2 className='create-route-title'>创建路由</h2>
          <CustomInput
            id='id'
            type='text'
            label='路由ID'
            labelPlacement='floating'
            form={formData}
            value={formData.id}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            required={true}
            requiredMessage='请输入路由ID'
          />
          <CustomInput
            id='title'
            type='text'
            label='标题'
            labelPlacement='floating'
            form={formData}
            value={formData.title}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            required={true}
            requiredMessage='请输入标题'
          />
          <CustomInput
            id='path'
            type='text'
            label='路由路径'
            labelPlacement='floating'
            form={formData}
            value={formData.path}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            required={true}
            requiredMessage='请输入路径'
          />
          <CustomInput
            id='componentPath'
            type='text'
            label='组件路径'
            labelPlacement='floating'
            form={formData}
            value={formData.componentPath}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            required={true}
            requiredMessage='请输入组件路径'
          />
          <CustomInput
            id='icon'
            type='text'
            label='图标'
            labelPlacement='floating'
            form={formData}
            value={formData.icon}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            placeholder='图标名称（可选）'
          />
          <CustomInput
            id='parentId'
            type='text'
            label='父级ID'
            labelPlacement='floating'
            form={formData}
            value={formData.parentId || ''}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            placeholder='如果是顶级路由可留空'
          />
          <CustomInput
            id='level'
            type='number'
            label='层级'
            labelPlacement='floating'
            form={formData}
            value={formData.level?.toString() || ''}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            placeholder='层级（可选）'
          />
          <CustomInput
            id='order'
            type='number'
            label='排序'
            labelPlacement='floating'
            form={formData}
            value={formData.order?.toString() || ''}
            setValue={handleSetFormData}
            setTouched={setTouched}
            handleWarningData={handleWarningData}
            isTouched={isTouched}
            placeholder='排序（可选）'
          />
          <Toggle
            label='启用'
            required={true}
            checked={formData.isActive ?? false}
            onChange={(checked) => setFormData({ ...formData, isActive: checked })}
          />
        </div>
      </IonContent>
      <IonFooter className='ion-padding route-modal-footer'>
        <IonButton
          className='orange-btn'
          onClick={onCreate}
          size='default'
          disabled={!isFormValid()}
        >
          创建
        </IonButton>
        <IonButton
          className='white-btn mg-t-10'
          fill='clear'
          expand='block'
          onClick={handleClose}
          size='default'
        >
          取消
        </IonButton>
      </IonFooter>
    </IonModal>
  );
};

export default CreateRouteModal;

