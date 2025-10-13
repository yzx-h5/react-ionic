import React from 'react';
import { IonModal, IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonIcon } from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import { ComponentInstance } from '../types';
import { renderComponent } from '../config/componentRenderer';
import './PreviewModal.scss';

interface PreviewModalProps {
  isOpen: boolean;
  components: ComponentInstance[];
  onClose: () => void;
}

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, components, onClose }) => {
  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="preview-modal">
      <IonHeader>
        <IonToolbar>
          <IonTitle>页面预览</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={onClose}>
              <IonIcon icon={closeOutline} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="preview-content">
        <div className="preview-container">
          {components.length === 0 ? (
            <div className="empty-preview">
              <p>暂无组件可预览</p>
            </div>
          ) : (
            <div className="preview-components">
              {components.filter(c => c && c.id).map((component) => (
                <div key={component.id} className="preview-component" style={component.style}>
                  {renderComponent(component)}
                </div>
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonModal>
  );
};

export default PreviewModal;

