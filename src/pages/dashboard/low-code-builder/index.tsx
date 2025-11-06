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
  useIonToast,
} from '@ionic/react';
import {
  playOutline,
  saveOutline,
  trashOutline,
  cloudDownloadOutline,
  documentTextOutline,
  cloudUploadOutline,
  albumsOutline,
  eyeOutline,
} from 'ionicons/icons';
import { useAlert } from '@/hooks/useAlert';
import ComponentPanel from './components/ComponentPanel';
import Canvas from './components/Canvas';
import PropertyPanel from './components/PropertyPanel';
import PreviewModal from './components/PreviewModal';
import TemplateModal from './components/TemplateModal';
import SaveTemplateModal from './components/SaveTemplateModal';
import EditTemplateModal from './components/EditTemplateModal';
import { ComponentInstance, ComponentConfig } from './types';
import { Template } from '@/types/Template';
import './index.scss';

const LowCodeBuilder: React.FC = () => {
  const [components, setComponents] = useState<ComponentInstance[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<ComponentInstance | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [showClearAlert, setShowClearAlert] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showSaveTemplateModal, setShowSaveTemplateModal] = useState(false);
  const [showEditTemplateModal, setShowEditTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [currentLoadedTemplate, setCurrentLoadedTemplate] = useState<Template | null>(null);
  const [refreshTemplateList, setRefreshTemplateList] = useState(0); // 用于触发模板列表刷新
  const [activeTab, setActiveTab] = useState<'components' | 'canvas' | 'properties'>('canvas');
  const { showAlert } = useAlert();
  const [present] = useIonToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // 递归查找并更新组件树
  const updateComponentTree = (
    components: ComponentInstance[],
    parentId: string | null,
    newComponent: ComponentInstance
  ): ComponentInstance[] => {
    if (parentId === null) {
      return [...components, newComponent];
    }

    return components.map((comp) => {
      if (comp.id === parentId) {
        // 找到父组件，添加到其 children
        return {
          ...comp,
          children: [...(comp.children || []), newComponent],
        };
      } else if (comp.children && comp.children.length > 0) {
        // 递归查找子组件
        return {
          ...comp,
          children: updateComponentTree(comp.children, parentId, newComponent),
        };
      }
      return comp;
    });
  };

  // 添加组件到画布或容器
  const handleAddComponent = useCallback((configOrParentId: ComponentConfig | string, config?: ComponentConfig) => {
    let parentId: string | null = null;
    let cellId: string | undefined = undefined;
    let componentConfig: ComponentConfig;

    // 兼容两种调用方式
    if (typeof configOrParentId === 'string') {
      parentId = configOrParentId;
      componentConfig = config!;
      
      // 检查是否包含单元格信息（格式：parentId_cell_xxx）
      if (parentId.includes('_cell_')) {
        const parts = parentId.split('_cell_');
        parentId = parts[0]; // 真实的父组件 ID
        cellId = parts[1]; // 单元格 ID
      }
    } else {
      componentConfig = configOrParentId;
    }

    const newComponent: ComponentInstance = {
      id: `${componentConfig.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: componentConfig.type,
      props: { ...componentConfig.defaultProps },
      children: [],
      style: {},
      cellId,
    };

    setComponents((prev) => updateComponentTree(prev, parentId, newComponent));
    
    // 移动端自动切换到画布
    if (window.innerWidth <= 768) {
      setActiveTab('canvas');
    }
  }, []);

  // 递归更新组件
  const updateComponentInTree = (
    components: ComponentInstance[],
    id: string,
    updates: Partial<ComponentInstance>
  ): ComponentInstance[] => {
    return components.map((comp) => {
      if (comp.id === id) {
        return { ...comp, ...updates };
      } else if (comp.children && comp.children.length > 0) {
        return {
          ...comp,
          children: updateComponentInTree(comp.children, id, updates),
        };
      }
      return comp;
    });
  };

  // 更新组件属性
  const handleUpdateComponent = useCallback((id: string, updates: Partial<ComponentInstance>) => {
    setComponents((prev: ComponentInstance[]) => updateComponentInTree(prev, id, updates));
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

  // 递归删除组件
  const deleteComponentInTree = (components: ComponentInstance[], id: string): ComponentInstance[] => {
    return components
      .filter((comp) => comp.id !== id)
      .map((comp) => {
        if (comp.children && comp.children.length > 0) {
          return {
            ...comp,
            children: deleteComponentInTree(comp.children, id),
          };
        }
        return comp;
      });
  };

  // 删除组件
  const handleDeleteComponent = useCallback((id: string) => {
    setComponents((prev) => deleteComponentInTree(prev, id));
    if (selectedComponent?.id === id) {
      setSelectedComponent(null);
    }
  }, [selectedComponent]);

  // 递归查找组件
  const findComponentInTree = (components: ComponentInstance[], id: string): ComponentInstance | null => {
    for (const comp of components) {
      if (comp.id === id) {
        return comp;
      }
      if (comp.children && comp.children.length > 0) {
        const found = findComponentInTree(comp.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // 深度复制组件（包括子组件）
  const deepCloneComponent = (component: ComponentInstance): ComponentInstance => {
    return {
      ...component,
      id: `${component.type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      children: component.children ? component.children.map(deepCloneComponent) : [],
    };
  };

  // 递归添加复制的组件到相同父级
  const duplicateComponentInTree = (
    components: ComponentInstance[],
    id: string,
    parentId: string | null
  ): { newComponents: ComponentInstance[]; duplicated: boolean } => {
    if (parentId === null) {
      // 在根级别查找并复制
      const index = components.findIndex((comp) => comp.id === id);
      if (index !== -1) {
        const newComponent = deepCloneComponent(components[index]);
        const newComponents = [...components];
        newComponents.splice(index + 1, 0, newComponent);
        return { newComponents, duplicated: true };
      }
    }

    let duplicated = false;
    const newComponents = components.map((comp) => {
      if (comp.id === parentId && comp.children) {
        const childIndex = comp.children.findIndex((child) => child.id === id);
        if (childIndex !== -1) {
          const newChild = deepCloneComponent(comp.children[childIndex]);
          const newChildren = [...comp.children];
          newChildren.splice(childIndex + 1, 0, newChild);
          duplicated = true;
          return { ...comp, children: newChildren };
        }
      }
      if (!duplicated && comp.children && comp.children.length > 0) {
        const result = duplicateComponentInTree(comp.children, id, parentId);
        if (result.duplicated) {
          duplicated = true;
          return { ...comp, children: result.newComponents };
        }
      }
      return comp;
    });

    return { newComponents, duplicated };
  };

  // 查找组件的父级
  const findParentId = (components: ComponentInstance[], id: string, parentId: string | null = null): string | null => {
    for (const comp of components) {
      if (comp.id === id) {
        return parentId;
      }
      if (comp.children && comp.children.length > 0) {
        const found = findParentId(comp.children, id, comp.id);
        if (found !== null) return found;
      }
    }
    return null;
  };

  // 复制组件
  const handleDuplicateComponent = useCallback((id: string) => {
    const component = findComponentInTree(components, id);
    if (component) {
      const parentId = findParentId(components, id);
      const result = duplicateComponentInTree(components, id, parentId);
      if (result.duplicated) {
        setComponents(result.newComponents);
      }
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

  // 打开保存模板弹窗
  const handleSave = () => {
    setShowSaveTemplateModal(true);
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
    present({
      message: '导出成功！',
      duration: 1000,
      color: 'light',
      position: 'top',
      animated: true
    });
  };

  // 清空画布
  const handleClear = () => {
    setShowClearAlert(true);
  };

  // 确认清空画布
  const confirmClear = () => {
    setComponents([]);
    setSelectedComponent(null);
    setCurrentLoadedTemplate(null);
    setShowClearAlert(false);
    present({
      message: '画布已清空',
      duration: 1000,
      color: 'light',
      position: 'top',
      animated: true
    });
  };

  // 触发导入文件选择
  const handleImport = () => {
    fileInputRef.current?.click();
  };

  // 处理文件导入
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const data = JSON.parse(content);
        if (Array.isArray(data)) {
          setComponents(data);
          setSelectedComponent(null);
          present({
            message: `导入成功！加载了 ${data.length} 个组件`,
            duration: 1500,
            color: 'success',
            position: 'top',
          });
        } else if (data.components && Array.isArray(data.components)) {
          setComponents(data.components);
          setSelectedComponent(null);
          present({
            message: `导入成功！加载了 ${data.components.length} 个组件`,
            duration: 1500,
            color: 'success',
            position: 'top',
          });
        } else {
          present({
            message: 'JSON 格式错误：需要组件数组或包含 components 字段',
            duration: 2000,
            color: 'danger',
            position: 'top',
          });
        }
      } catch (error) {
        present({
          message: 'JSON 文件解析失败，请检查文件格式',
          duration: 2000,
          color: 'danger',
          position: 'top',
        });
      }
    };
    reader.readAsText(file);
    
    // 重置文件输入，允许重复选择同一文件
    e.target.value = '';
  };

  // 从模板加载组件
  const handleLoadTemplate = (template: Template) => {
    const templateComponents = JSON.parse(template.templateData) as ComponentInstance[];
    setComponents(templateComponents);
    setSelectedComponent(null);
    setCurrentLoadedTemplate(template);
  };

  return (
    <IonPage>
      <IonHeader className="low-code-builder-header">
        <IonToolbar>
          <IonButtons slot="end" className="toolbar-buttons">
            <IonButton onClick={() => setShowTemplateModal(true)} size="small" color="tertiary">
              <IonIcon slot="start" icon={albumsOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">模板</span>
            </IonButton>
            <IonButton onClick={handleImport} size="small" color="secondary">
              <IonIcon slot="start" icon={documentTextOutline} style={{ fontSize: '16px' }} />
              <span className="button-text">导入</span>
            </IonButton>
            {components.length > 0 && (
              <>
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
              </>
            )}
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="low-code-builder" fullscreen>
        {/* 移动端标签页切换 */}
        <div className="mobile-tabs" data-testid="mobile-tabs">
          <IonSegment value={activeTab} onIonChange={(e) => setActiveTab(e.detail.value as any)} mode="md">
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

        {/* 隐藏的文件导入输入框 */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />

        {/* 预览模态框 */}
        <PreviewModal
          isOpen={showPreview}
          components={components}
          onClose={() => setShowPreview(false)}
          onUpdateComponents={setComponents}
        />

        {/* 模板管理弹窗 */}
        <TemplateModal
          isOpen={showTemplateModal}
          onClose={() => setShowTemplateModal(false)}
          onLoadTemplate={handleLoadTemplate}
          onEditTemplate={(template) => {
            setEditingTemplate(template);
            setShowEditTemplateModal(true);
          }}
          refreshTrigger={refreshTemplateList}
        />

        {/* 保存模板弹窗 */}
        <SaveTemplateModal
          isOpen={showSaveTemplateModal}
          onClose={() => setShowSaveTemplateModal(false)}
          components={components}
          currentTemplate={currentLoadedTemplate}
          onSaveSuccess={() => {
            setRefreshTemplateList(prev => prev + 1);
          }}
        />

        {/* 编辑模板弹窗 */}
        <EditTemplateModal
          isOpen={showEditTemplateModal}
          template={editingTemplate}
          onClose={() => {
            setShowEditTemplateModal(false);
            setEditingTemplate(null);
          }}
          onUpdateSuccess={() => {
            // 编辑成功后刷新模板列表
            setRefreshTemplateList(prev => prev + 1);
          }}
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

