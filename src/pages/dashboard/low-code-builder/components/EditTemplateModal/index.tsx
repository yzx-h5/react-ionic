import React, { useState, useEffect } from 'react';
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
import { updateTemplate } from '@/api/template';
import { Template } from '@/types/Template';
import Toggle from '@/components/toggle';
import CustomInput from '@/components/custom-input';
import './index.scss';

interface EditTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: Template | null;
  onUpdateSuccess?: () => void;
}

const EditTemplateModal: React.FC<EditTemplateModalProps> = ({
  isOpen,
  onClose,
  template,
  onUpdateSuccess,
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

  useEffect(() => {
    if (template) {
      setFormData({
        templateName: template.templateName,
        channel: template.channel || 'mobile',
        version: template.version || '1.0.0',
      });
      setIsActive(template.status === 'active');
      setTouched(false);
      setWarnings([]);
    }
  }, [template]);

  const handleWarningData = (data: any) => {
    if (data.message) {
      setWarnings([data]);
      return;
    }
    if (warnings.filter(item => item.id === data.id).length === 0) {
      setWarnings([]);
    }
  };

  const handleUpdateTemplate = async () => {
    if (!template) return;

    setTouched(true);

    if (warnings.length > 0 || !formData.templateName.trim()) {
      return;
    }

    try {
      setLoading(true);
      const response = await updateTemplate({
        id: template.id,
        templateName: formData.templateName.trim(),
        channel: formData.channel,
        status: isActive ? 'active' : 'inactive',
        version: formData.version,
      });
      if (response.statusCode === 200) {
        present({
          message: '模板更新成功',
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        onUpdateSuccess?.();
        onClose();
      }
    } catch (error: any) {
      console.error('更新模板失败:', error);
      present({
        message: error?.response?.data?.message || '更新模板失败',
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
          <IonTitle>编辑模板</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={ handleClose } disabled={ loading }>
              <IonIcon icon={ closeOutline } />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        { template && (
          <div className="save-template-container">
            <div className="form-section">
              <IonList>
                <CustomInput
                  id="templateName"
                  type="text"
                  label="模板名称"
                  labelPlacement="floating"
                  form={ formData }
                  value={ formData.templateName }
                  setValue={ setFormData }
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
                  setValue={ setFormData }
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
                <IonButton expand="block" onClick={ handleUpdateTemplate } disabled={ loading }>
                  { loading ? <IonSpinner name="crescent" /> : <IonIcon slot="start" icon={ saveOutline } /> }
                  更新模板
                </IonButton>
              </div>
            </div>
          </div>
        ) }
      </IonContent>
    </IonModal>
  );
};

export default EditTemplateModal;
