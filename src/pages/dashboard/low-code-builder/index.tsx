import React, { useState, useCallback } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonButtons,
  IonAlert,
  IonSegment,
  IonSegmentButton,
  IonLabel,
} from '@ionic/react';
import {
  playOutline,
  saveOutline,
  trashOutline,
  cloudUploadOutline,
  cloudDownloadOutline,
} from 'ionicons/icons';
import { useAlert } from '@/hooks/useAlert';
import ComponentPanel from './components/ComponentPanel';
import Canvas from './components/Canvas';
import PropertyPanel from './components/PropertyPanel';
import PreviewModal from './components/PreviewModal';
import { ComponentInstance, ComponentConfig } from './types';
import './index.scss';

const LowCodeBuilder: React.FC = () => {
  const [components, setComponents] = useState<ComponentInstance[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<ComponentInstance | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [activeTab, setActiveTab] = useState<'components' | 'canvas' | 'properties'>('canvas');
  const { showAlert } = useAlert();

  // 添加组件到画布
  const handleAddComponent = useCallback((config: ComponentConfig) => {
    const newComponent: ComponentInstance = {
      id: `${config.type}_${Date.now()}`,
      type: config.type,
      props: { ...config.defaultProps },
      children: config.defaultChildren || [],
      style: {},
    };
    setComponents((prev) => [...prev, newComponent]);
    
    // 移动端自动切换到画布
    if (window.innerWidth <= 768) {
      setActiveTab('canvas');
    }
  }, []);

  // 更新组件属性
  const handleUpdateComponent = useCallback((id: string, updates: Partial<ComponentInstance>) => {
    setComponents((prev: ComponentInstance[]) =>
      prev.map((comp) => (comp.id === id ? { ...comp, ...updates } : comp))
    );
    if (selectedComponent?.id === id) {
      setSelectedComponent((prev: ComponentInstance | null) => (prev ? { ...prev, ...updates } : null));
    }
  }, [selectedComponent]);

  // 选中组件时，移动端自动切换到属性面板
  const handleSelectComponent = useCallback((component: ComponentInstance | null) => {
    setSelectedComponent(component);
    if (component && window.innerWidth <= 768) {
      setActiveTab('properties');
    }
  }, []);

  // 删除组件
  const handleDeleteComponent = useCallback((id: string) => {
    setComponents((prev) => prev.filter((comp) => comp.id !== id));
    if (selectedComponent?.id === id) {
      setSelectedComponent(null);
    }
  }, [selectedComponent]);

  // 复制组件
  const handleDuplicateComponent = useCallback((id: string) => {
    const component = components.find((comp) => comp.id === id);
    if (component) {
      const newComponent: ComponentInstance = {
        ...component,
        id: `${component.type}_${Date.now()}`,
      };
      setComponents((prev) => [...prev, newComponent]);
    }
  }, [components]);

  // 移动组件位置
  const handleMoveComponent = useCallback((dragIndex: number, hoverIndex: number) => {
    setComponents((prev) => {
      const newComponents = [...prev];
      const [removed] = newComponents.splice(dragIndex, 1);
      newComponents.splice(hoverIndex, 0, removed);
      return newComponents;
    });
  }, []);

  // 保存到本地存储
  const handleSave = () => {
    const data = {
      components,
      timestamp: new Date().toISOString(),
    };
    localStorage.setItem('low-code-builder', JSON.stringify(data));
    showAlert('保存成功！');
  };

  // 导出 JSON
  const handleExport = () => {
    const data = {
      components,
      timestamp: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `low-code-page-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showAlert('导出成功！');
  };

  // 清空画布
  const handleClear = () => {
    setShowClearAlert(true);
  };

  // 确认清空画布
  const confirmClear = () => {
    setComponents([]);
    setSelectedComponent(null);
    setShowClearAlert(false);
    showAlert('画布已清空');
  };

  // 加载保存的数据
  const handleLoad = () => {
    const saved = localStorage.getItem('low-code-builder');
    if (saved) {
      try {
        const data = JSON.parse(saved);
        setComponents(data.components || []);
        showAlert('加载成功！');
      } catch (error) {
        showAlert('加载失败，数据格式错误');
      }
    } else {
      showAlert('没有找到保存的数据');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>低代码可视化搭建平台</IonTitle>
          <IonButtons slot="end" className="toolbar-buttons">
            <IonButton onClick={handleLoad} size="small">
              <IonIcon slot="start" icon={cloudUploadOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">加载</span>
            </IonButton>
            <IonButton onClick={handleSave} size="small">
              <IonIcon slot="start" icon={saveOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">保存</span>
            </IonButton>
            <IonButton onClick={handleExport} size="small">
              <IonIcon slot="start" icon={cloudDownloadOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">导出</span>
            </IonButton>
            <IonButton onClick={() => setShowPreview(true)} color="primary" size="small">
              <IonIcon slot="start" icon={playOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">预览</span>
            </IonButton>
            <IonButton onClick={handleClear} color="danger" size="small">
              <IonIcon slot="start" icon={trashOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">清空</span>
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="low-code-builder">
        {/* 移动端标签页切换 */}
        <div className="mobile-tabs">
          <IonSegment value={activeTab} onIonChange={(e) => setActiveTab(e.detail.value as any)}>
            <IonSegmentButton value="components">
              <IonLabel>组件</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="canvas">
              <IonLabel>画布</IonLabel>
            </IonSegmentButton>
            <IonSegmentButton value="properties">
              <IonLabel>属性</IonLabel>
            </IonSegmentButton>
          </IonSegment>
        </div>

        <div className="builder-container">
          {/* 左侧：组件面板 */}
          <div className={`panel-wrapper component-panel-wrapper ${activeTab === 'components' ? 'active' : ''}`}>
            <ComponentPanel onAddComponent={handleAddComponent} />
          </div>

          {/* 中间：画布区域 */}
          <div className={`panel-wrapper canvas-wrapper ${activeTab === 'canvas' ? 'active' : ''}`}>
            <Canvas
              components={components}
              selectedComponent={selectedComponent}
              onSelectComponent={handleSelectComponent}
              onAddComponent={handleAddComponent}
              onUpdateComponent={handleUpdateComponent}
              onDeleteComponent={handleDeleteComponent}
              onDuplicateComponent={handleDuplicateComponent}
              onMoveComponent={handleMoveComponent}
            />
          </div>

          {/* 右侧：属性编辑面板 */}
          <div className={`panel-wrapper property-panel-wrapper ${activeTab === 'properties' ? 'active' : ''}`}>
            <PropertyPanel
              selectedComponent={selectedComponent}
              onUpdateComponent={handleUpdateComponent}
            />
          </div>
        </div>

        {/* 预览模态框 */}
        <PreviewModal
          isOpen={showPreview}
          components={components}
          onClose={() => setShowPreview(false)}
        />

        {/* 清空确认弹窗 */}
        <IonAlert
          isOpen={showClearAlert}
          header="确认清空"
          message="确定要清空画布吗？此操作不可恢复。"
          buttons={[
            {
              text: '取消',
              role: 'cancel',
              handler: () => setShowClearAlert(false),
            },
            {
              text: '确定',
              role: 'confirm',
              handler: confirmClear,
            },
          ]}
          onDidDismiss={() => setShowClearAlert(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default LowCodeBuilder;

