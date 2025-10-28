import { ComponentInstance, ComponentConfig } from '@/pages/dashboard/low-code-builder/types';

export interface RenderContext {
  parentId?: string;
  onAddComponent?: (parentId: string, config: ComponentConfig) => void;
  onUpdateComponent?: (id: string, updates: Partial<ComponentInstance>) => void;
  onDeleteComponent?: (id: string) => void;
  onDuplicateComponent?: (id: string) => void;
  onSelectComponent?: (component: ComponentInstance | null) => void;
  selectedComponent?: ComponentInstance | null;
}

