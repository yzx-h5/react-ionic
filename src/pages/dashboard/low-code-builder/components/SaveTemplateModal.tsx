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
  IonInput,
  IonIcon,
  useIonToast,
  IonSpinner,
  IonSelect,
  IonSelectOption,
} from '@ionic/react';
import { closeOutline, saveOutline } from 'ionicons/icons';
import { createTemplate } from '@/api/template';
import { ComponentInstance } from '../types';
import './SaveTemplateModal.scss';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  components: ComponentInstance[];
  onSaveSuccess?: () => void;
}

const SaveTemplateModal: React.FC<SaveTemplateModalProps> = ({
  isOpen,
  onClose,
  components,
  onSaveSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [present] = useIonToast();

  // 保存模板表单
  const [templateName, setTemplateName] = useState('');
  const [channel, setChannel] = useState('mobile');
  const [status, setStatus] = useState('active');
  const [version, setVersion] = useState('1.0.0');

  // 保存模板
  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      present({
        message: '请输入模板名称',
        duration: 2000,
        color: 'warning',
        position: 'top',
      });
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
      const response = await createTemplate({
        templateName: templateName.trim(),
        templateData,
        channel,
        status,
        version,
      });
      if (response.statusCode === 200) {
        present({
          message: '模板保存成功！',
          duration: 2000,
          color: 'success',
          position: 'top',
        });
        // 重置表单
        setTemplateName('');
        setChannel('mobile');
        setStatus('active');
        setVersion('1.0.0');
        onSaveSuccess?.();
        onClose();
      }
    } catch (error: any) {
      console.error('保存模板失败:', error);
      present({
        message: error?.response?.data?.message || '保存模板失败',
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
          <IonTitle>保存为模板</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={handleClose} disabled={loading}>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <div className="save-template-container">
          <div className="form-section">
            <p className="hint">当前画布有 {components.length} 个组件</p>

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
              <IonButton expand="block" onClick={handleSaveTemplate} disabled={loading}>
                {loading ? <IonSpinner name="crescent" /> : <IonIcon slot="start" icon={saveOutline} />}
                保存模板
              </IonButton>
            </div>
          </div>
        </div>
      </IonContent>
    </IonModal>
  );
};

export default SaveTemplateModal;

