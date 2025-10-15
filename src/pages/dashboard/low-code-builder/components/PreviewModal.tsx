import React, { useState } from 'react';
import { 
  IonModal, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonButtons, 
  IonButton, 
  IonContent, 
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonTextarea,
  useIonToast
} from '@ionic/react';
import { 
  closeOutline, 
  desktopOutline, 
  tabletPortraitOutline, 
  phonePortraitOutline,
  codeSlashOutline
} from 'ionicons/icons';
import { ComponentInstance } from '../types';
import { renderComponent } from '../config/componentRenderer';
import './PreviewModal.scss';

interface PreviewModalProps {
  isOpen: boolean;
  components: ComponentInstance[];
  onClose: () => void;
  onUpdateComponents?: (components: ComponentInstance[]) => void;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';
type ViewMode = 'preview' | 'json';

const PreviewModal: React.FC<PreviewModalProps> = ({ isOpen, components, onClose, onUpdateComponents }) => {
  const [viewportSize, setViewportSize] = useState<ViewportSize>('desktop');
  const [viewMode, setViewMode] = useState<ViewMode>('preview');
  const [jsonValue, setJsonValue] = useState('');
  const [present] = useIonToast();

  // 当切换到 JSON 视图时，更新 JSON 内容
  const handleViewModeChange = (mode: ViewMode) => {
    if (mode === 'json') {
      setJsonValue(JSON.stringify(components, null, 2));
    }
    setViewMode(mode);
  };

  // 应用 JSON 修改
  const handleApplyJson = () => {
    try {
      const parsedComponents = JSON.parse(jsonValue);
      if (onUpdateComponents) {
        onUpdateComponents(parsedComponents);
        present({
          message: 'JSON 已应用成功！',
          duration: 1500,
          color: 'success',
          position: 'top',
        });
      }
    } catch (error) {
      present({
        message: 'JSON 格式错误，请检查后重试',
        duration: 2000,
        color: 'danger',
        position: 'top',
      });
    }
  };

  // 获取视窗尺寸样式
  const getViewportStyle = () => {
    switch (viewportSize) {
      case 'mobile':
        return { maxWidth: '375px', margin: '0 auto' };
      case 'tablet':
        return { maxWidth: '768px', margin: '0 auto' };
      case 'desktop':
      default:
        return { maxWidth: '100%' };
    }
  };

  return (
    <IonModal isOpen={isOpen} onDidDismiss={onClose} className="preview-modal">
      <IonHeader>
        <IonToolbar className="preview-main-toolbar">
          {/* 中间：视图模式切换 */}
          <div slot="start" className="toolbar-start">
            <IonButtons>
              <IonButton 
                fill={viewMode === 'preview' ? 'solid' : 'outline'}
                color={viewMode === 'preview' ? 'primary' : 'medium'}
                onClick={() => handleViewModeChange('preview')}
                className="view-mode-button"
              >
                预览
              </IonButton>
              <IonButton 
                fill={viewMode === 'json' ? 'solid' : 'outline'}
                color={viewMode === 'json' ? 'primary' : 'medium'}
                onClick={() => handleViewModeChange('json')}
                className="view-mode-button"
              >
                JSON
              </IonButton>
            </IonButtons>
          </div>

          {/* 右侧：视窗切换和关闭按钮 */}
          <div slot="end" className="toolbar-end">
            {viewMode === 'preview' && (
              <IonButtons className="viewport-buttons">
                <IonButton 
                  fill={viewportSize === 'desktop' ? 'solid' : 'clear'}
                  color={viewportSize === 'desktop' ? 'primary' : 'medium'}
                  onClick={() => setViewportSize('desktop')}
                  className="viewport-button"
                  title="桌面视图"
                >
                  <IonIcon slot="icon-only" icon={desktopOutline} />
                </IonButton>
                <IonButton 
                  fill={viewportSize === 'tablet' ? 'solid' : 'clear'}
                  color={viewportSize === 'tablet' ? 'primary' : 'medium'}
                  onClick={() => setViewportSize('tablet')}
                  className="viewport-button"
                  title="平板视图"
                >
                  <IonIcon slot="icon-only" icon={tabletPortraitOutline} />
                </IonButton>
                <IonButton 
                  fill={viewportSize === 'mobile' ? 'solid' : 'clear'}
                  color={viewportSize === 'mobile' ? 'primary' : 'medium'}
                  onClick={() => setViewportSize('mobile')}
                  className="viewport-button"
                  title="手机视图"
                >
                  <IonIcon slot="icon-only" icon={phonePortraitOutline} />
                </IonButton>
              </IonButtons>
            )}
            <IonButton onClick={onClose} fill="clear" className="close-button">
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </div>
        </IonToolbar>
      </IonHeader>
      <IonContent className="preview-content" scrollY={true}>
        {viewMode === 'preview' ? (
          <div className="preview-container">
            <div className="preview-viewport" style={getViewportStyle()}>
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
          </div>
        ) : (
          <div className="json-editor-container">
            <div className="json-editor-header">
              <h3>JSON 配置</h3>
              <IonButton size="small" onClick={handleApplyJson}>
                应用修改
              </IonButton>
            </div>
            <IonTextarea
              value={jsonValue}
              onIonInput={(e) => setJsonValue(e.detail.value || '')}
              className="json-editor"
              autoGrow={true}
              spellcheck={false}
            />
          </div>
        )}
      </IonContent>
    </IonModal>
  );
};

export default PreviewModal;

