import React, { useState } from 'react';
import {
  IonModal,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonButtons,
  IonList,
  IonItem,
  IonLabel,
  IonIcon,
  useIonToast,
  IonSpinner,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import { closeOutline, saveOutline } from 'ionicons/icons';
import { createTemplate, updateTemplate } from '@/api/template';
import { Template } from '@/types/Template';
import { ComponentInstance } from '../../types';
import Toggle from '@/components/toggle';
import CustomInput from '@/components/custom-input';
import { getErrorMessage } from '@/utils/errorHandler';
import './index.scss';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  components: ComponentInstance[];
  currentTemplate?: Template | null;
  onSaveSuccess?: () => void;
}

const SaveTemplateModal: React.FC<SaveTemplateModalProps> = ({
  isOpen,
  onClose,
  components,
  currentTemplate,
  onSaveSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [present] = useIonToast();
  const [isTouched, setTouched] = useState(false);
  const [warnings, setWarnings] = useState<Array<{ id?: string; message?: string }>>([]);

  const [formData, setFormData] = useState({
    templateName: '',
    channel: 'mobile',
    version: '1.0.0',
  });
  const [isActive, setIsActive] = useState(true);

  const handleSetFormData = (value: string | Record<string, unknown> | null | undefined) => {
    if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      setFormData(value as typeof formData);
    }
  };

  React.useEffect(() => {
    if (isOpen && currentTemplate) {
      setFormData({
        templateName: currentTemplate.templateName,
        channel: currentTemplate.channel || 'mobile',
        version: currentTemplate.version || '1.0.0',
      });
      setIsActive(currentTemplate.status === 'active');
    } else if (!isOpen) {
      setFormData({
        templateName: '',
        channel: 'mobile',
        version: '1.0.0',
      });
      setIsActive(true);
      setTouched(false);
      setWarnings([]);
    }
  }, [isOpen, currentTemplate]);

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return;
    }
    if (warnings.filter(item => item.id === data.id).length === 0) {
      setWarnings([]);
    }
  };

  const handleSaveTemplate = async () => {
    setTouched(true);

    if (warnings.length > 0 || !formData.templateName.trim()) {
      return;
    }

    if (components.length === 0) {
      present({
        message: '画布为空，无法保存模板',
        duration: 2000,
        color: 'warning',
        position: 'top',
      });
      return;
    }

    try {
      setLoading(true);
      const templateData = JSON.stringify(components);
      let response;
      if (currentTemplate) {
        response = await updateTemplate({
          id: currentTemplate.id,
          templateName: formData.templateName.trim(),
          templateData,
          channel: formData.channel,
          status: isActive ? 'active' : 'inactive',
          version: formData.version,
        });
      } else {
        response = await createTemplate({
          templateName: formData.templateName.trim(),
          templateData,
          channel: formData.channel,
          status: isActive ? 'active' : 'inactive',
          version: formData.version,
        });
      }

      if (response.statusCode === 200) {
        present({
          message: currentTemplate ? '模板更新成功' : '模板保存成功',
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        setFormData({
          templateName: '',
          channel: 'mobile',
          version: '1.0.0',
        });
        setIsActive(true);
        setTouched(false);
        setWarnings([]);
        onSaveSuccess?.();
        onClose();
      }
    } catch (error: unknown) {
      present({
        message: getErrorMessage(error) || '保存模板失败',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
    }
  };

  return (
    <IonModal isOpen={ isOpen } onDidDismiss={ handleClose } className="save-template-modal">
      <IonHeader>
        <IonToolbar>
          <IonTitle>{ currentTemplate ? '更新模板' : '保存为模板' }</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={ handleClose } disabled={ loading }>
              <IonIcon icon={ closeOutline } />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="save-template-container">
          <div className="form-section">
            <p className="hint">当前画布含 { components.length } 个组件</p>

            <IonList>
              <CustomInput
                id="templateName"
                type="text"
                label="模板名称"
                labelPlacement="floating"
                form={ formData }
                value={ formData.templateName }
                setValue={ handleSetFormData }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                required={ true }
                requiredMessage="请输入模板名称"
                disabled={ loading }
                maxlength={ 100 }
              />

              <IonItem>
                <IonLabel position="stacked">渠道</IonLabel>
                <IonSelect
                  value={ formData.channel }
                  onIonChange={ (e) => setFormData({ ...formData, channel: e.detail.value }) }
                  disabled={ loading }
                >
                  <IonSelectOption value="mobile">移动端</IonSelectOption>
                  <IonSelectOption value="pc">PC端</IonSelectOption>
                  <IonSelectOption value="mini-program">小程序</IonSelectOption>
                </IonSelect>
              </IonItem>

              <CustomInput
                id="version"
                type="text"
                label="版本号"
                labelPlacement="floating"
                form={ formData }
                value={ formData.version }
                setValue={ handleSetFormData }
                setTouched={ setTouched }
                handleWarningData={ handleWarningData }
                isTouched={ isTouched }
                disabled={ loading }
              />
            </IonList>

            <Toggle
              label="启用"
              checked={ isActive }
              onChange={ (checked) => setIsActive(checked) }
              disabled={ loading }
            />

            <div className="button-group">
              <IonButton expand="block" onClick={ handleSaveTemplate } disabled={ loading }>
                { loading ? <IonSpinner name="crescent" /> : <IonIcon slot="start" icon={ saveOutline } /> }
                { currentTemplate ? '更新模板' : '保存模板' }
              </IonButton>
            </div>
          </div>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default SaveTemplateModal;
