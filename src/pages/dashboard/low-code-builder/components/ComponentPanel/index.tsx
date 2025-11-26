import React, { useState } from 'react';
import { IonIcon, IonSearchbar, IonChip } from '@ionic/react';
import { ComponentConfig, ComponentCategory } from '../../types';
import { componentRegistry } from '../../config/componentRegistry';
import './index.scss';

interface ComponentPanelProps {
  onAddComponent: (config: ComponentConfig) => void;
}

const ComponentPanel: React.FC<ComponentPanelProps> = ({ onAddComponent }) => {
  const [searchText, setSearchText] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { key: 'all', label: '全部' },
    { key: ComponentCategory.BASIC, label: '基础组件' },
    { key: ComponentCategory.LAYOUT, label: '布局组件' },
    { key: ComponentCategory.FORM, label: '表单组件' },
    { key: ComponentCategory.DATA, label: '数据展示' },
    { key: ComponentCategory.FEEDBACK, label: '反馈组件' },
    { key: ComponentCategory.CUSTOM, label: '自定义组件' },
  ];

  const filteredComponents = componentRegistry.filter((comp) => {
    const matchSearch = comp.label.toLowerCase().includes(searchText.toLowerCase());
    const matchCategory = selectedCategory === 'all' || comp.category === selectedCategory;
    return matchSearch && matchCategory;
  });

  const handleDragStart = (e: React.DragEvent, config: ComponentConfig) => {
    e.dataTransfer.setData('component', JSON.stringify(config));
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="component-panel">
      <div className="panel-header">
        <h3>组件库</h3>
        <IonSearchbar
          value={ searchText }
          onIonInput={ (e) => setSearchText(e.detail.value || '') }
          placeholder="搜索组件..."
          className="component-search"
        />
      </div>

      <div className="category-tabs">
        { categories.map((cat) => (
          <IonChip
            key={ cat.key }
            color={ selectedCategory === cat.key ? 'primary' : 'medium' }
            onClick={ () => setSelectedCategory(cat.key) }
          >
            { cat.label }
          </IonChip>
        )) }
      </div>

      <div className="component-list">
        { filteredComponents.map((config) => (
          <div
            key={ config.type }
            className="component-item"
            draggable
            onDragStart={ (e) => handleDragStart(e, config) }
            onClick={ () => onAddComponent(config) }
          >
            <div className="component-icon">
              <IonIcon icon={ config.icon } />
            </div>
            <div className="component-info">
              <div className="component-label">{ config.label }</div>
              <div className="component-type">{ config.type }</div>
            </div>
          </div>
        )) }
      </div>

      <div className="panel-footer">
        <p className="help-text">👉 拖拽或点击组件添加到画布</p>
      </div>
    </div>
  );
};

export default ComponentPanel;
