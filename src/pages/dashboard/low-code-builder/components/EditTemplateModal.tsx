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
  IonInput,
  IonIcon,
  useIonToast,
  IonSpinner,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import { closeOutline, saveOutline } from 'ionicons/icons';
import { updateTemplate } from '@/api/template';
import { Template } from '@/types/Template';
import './SaveTemplateModal.scss';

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

  // 表单字段
  const [templateName, setTemplateName] = useState('');
  const [channel, setChannel] = useState('mobile');
  const [status, setStatus] = useState('active');
  const [version, setVersion] = useState('1.0.0');

  // 当模板数据变化时更新表单
  useEffect(() => {
    if (template) {
      setTemplateName(template.templateName);
      setChannel(template.channel || 'mobile');
      setStatus(template.status);
      setVersion(template.version || '1.0.0');
    }
  }, [template]);

  // 更新模板
  const handleUpdateTemplate = async () => {
    if (!template) return;

    if (!templateName.trim()) {
      present({
        message: '请输入模板名称',
        duration: 2000,
        color: 'warning',
        position: 'top',
      });
      return;
    }

    try {
      setLoading(true);
      const response = await updateTemplate({
        id: template.id,
        templateName: templateName.trim(),
        channel,
        status,
        version,
      });
      if (response.statusCode === 200) {
        present({
          message: '模板更新成功！',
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
    <IonModal isOpen={isOpen} onDidDismiss={handleClose} className="save-template-modal">
      <IonHeader>
        <IonToolbar>
          <IonTitle>编辑模板</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleClose} disabled={loading}>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        {template && (
          <div className="save-template-container">
            <div className="form-section">
              <IonList>
              <IonItem>
                <IonLabel position="stacked">模板名称 *</IonLabel>
                <IonInput
                  value={templateName}
                  onIonInput={(e) => setTemplateName(e.detail.value || '')}
                  placeholder="请输入模板名称"
                  maxlength={100}
                  disabled={loading}
                />
              </IonItem>

              <IonItem>
                <IonLabel position="stacked">渠道</IonLabel>
                <IonSelect value={channel} onIonChange={(e) => setChannel(e.detail.value)} disabled={loading}>
                  <IonSelectOption value="mobile">移动端</IonSelectOption>
                  <IonSelectOption value="pc">PC端</IonSelectOption>
                  <IonSelectOption value="mini-program">小程序</IonSelectOption>
                </IonSelect>
              </IonItem>

              <IonItem>
                <IonLabel position="stacked">版本号</IonLabel>
                <IonInput
                  value={version}
                  onIonInput={(e) => setVersion(e.detail.value || '1.0.0')}
                  placeholder="1.0.0"
                  disabled={loading}
                />
              </IonItem>

              <IonItem>
                <IonLabel position="stacked">状态</IonLabel>
                <IonSelect value={status} onIonChange={(e) => setStatus(e.detail.value)} disabled={loading}>
                  <IonSelectOption value="active">启用</IonSelectOption>
                  <IonSelectOption value="inactive">禁用</IonSelectOption>
                </IonSelect>
              </IonItem>
            </IonList>

              <div className="button-group">
                <IonButton expand="block" onClick={handleUpdateTemplate} disabled={loading}>
                  {loading ? <IonSpinner name="crescent" /> : <IonIcon slot="start" icon={saveOutline} />}
                  更新模板
                </IonButton>
              </div>
            </div>
          </div>
        )}
      </IonContent>
    </IonModal>
  );
};

export default EditTemplateModal;

