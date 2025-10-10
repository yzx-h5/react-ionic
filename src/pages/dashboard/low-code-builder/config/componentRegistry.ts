import {
  textOutline,
  imageOutline,
  squareOutline,
  listOutline,
  createOutline,
  cardOutline,
  gridOutline,
  layersOutline,
  checkboxOutline,
  radioButtonOnOutline,
  toggleOutline,
  calendarOutline,
  barChartOutline,
  pieChartOutline,
  statsChartOutline,
  mapOutline,
  cloudUploadOutline,
  personCircleOutline,
} from 'ionicons/icons';
import { ComponentConfig, ComponentCategory } from '../types';

export const componentRegistry: ComponentConfig[] = [
  // 基础组件
  {
    type: 'Text',
    label: '文本',
    icon: textOutline,
    category: ComponentCategory.BASIC,
    defaultProps: {
      text: '这是一段文本',
      fontSize: 16,
      color: '#333333',
      fontWeight: 'normal',
      textAlign: 'left',
    },
    propsSchema: [
      { name: 'text', label: '文本内容', type: 'textarea', defaultValue: '这是一段文本' },
      { name: 'fontSize', label: '字体大小', type: 'number', defaultValue: 16 },
      { name: 'color', label: '字体颜色', type: 'color', defaultValue: '#333333' },
      {
        name: 'fontWeight',
        label: '字体粗细',
        type: 'select',
        defaultValue: 'normal',
        options: [
          { label: '正常', value: 'normal' },
          { label: '粗体', value: 'bold' },
          { label: '细体', value: 'lighter' },
        ],
      },
      {
        name: 'textAlign',
        label: '对齐方式',
        type: 'select',
        defaultValue: 'left',
        options: [
          { label: '左对齐', value: 'left' },
          { label: '居中', value: 'center' },
          { label: '右对齐', value: 'right' },
        ],
      },
    ],
  },
  {
    type: 'Button',
    label: '按钮',
    icon: squareOutline,
    category: ComponentCategory.BASIC,
    defaultProps: {
      text: '按钮',
      color: 'primary',
      fill: 'solid',
      expand: 'block',
      disabled: false,
    },
    propsSchema: [
      { name: 'text', label: '按钮文本', type: 'string', defaultValue: '按钮' },
      {
        name: 'color',
        label: '颜色',
        type: 'select',
        defaultValue: 'primary',
        options: [
          { label: '主色', value: 'primary' },
          { label: '次要', value: 'secondary' },
          { label: '成功', value: 'success' },
          { label: '警告', value: 'warning' },
          { label: '危险', value: 'danger' },
        ],
      },
      {
        name: 'fill',
        label: '填充样式',
        type: 'select',
        defaultValue: 'solid',
        options: [
          { label: '实心', value: 'solid' },
          { label: '轮廓', value: 'outline' },
          { label: '清除', value: 'clear' },
        ],
      },
      {
        name: 'expand',
        label: '扩展样式',
        type: 'select',
        defaultValue: 'block',
        options: [
          { label: '块级', value: 'block' },
          { label: '完整', value: 'full' },
          { label: '默认', value: '' },
        ],
      },
      { name: 'disabled', label: '禁用', type: 'boolean', defaultValue: false },
    ],
  },
  {
    type: 'Image',
    label: '图片',
    icon: imageOutline,
    category: ComponentCategory.BASIC,
    defaultProps: {
      src: 'https://via.placeholder.com/400x300',
      alt: '图片',
      width: '100%',
      height: 'auto',
    },
    propsSchema: [
      { name: 'src', label: '图片链接', type: 'string', defaultValue: 'https://via.placeholder.com/400x300' },
      { name: 'alt', label: '替代文本', type: 'string', defaultValue: '图片' },
      { name: 'width', label: '宽度', type: 'string', defaultValue: '100%' },
      { name: 'height', label: '高度', type: 'string', defaultValue: 'auto' },
    ],
  },

  // 布局组件
  {
    type: 'Container',
    label: '容器',
    icon: squareOutline,
    category: ComponentCategory.LAYOUT,
    defaultProps: {
      padding: 16,
      background: '#ffffff',
      borderRadius: 8,
      borderWidth: 1,
      borderColor: '#e0e0e0',
    },
    propsSchema: [
      { name: 'padding', label: '内边距', type: 'number', defaultValue: 16 },
      { name: 'background', label: '背景色', type: 'color', defaultValue: '#ffffff' },
      { name: 'borderRadius', label: '圆角', type: 'number', defaultValue: 8 },
      { name: 'borderWidth', label: '边框宽度', type: 'number', defaultValue: 1 },
      { name: 'borderColor', label: '边框颜色', type: 'color', defaultValue: '#e0e0e0' },
    ],
  },
  {
    type: 'Card',
    label: '卡片',
    icon: cardOutline,
    category: ComponentCategory.LAYOUT,
    defaultProps: {
      title: '卡片标题',
      subtitle: '卡片副标题',
      content: '这是卡片内容',
    },
    propsSchema: [
      { name: 'title', label: '标题', type: 'string', defaultValue: '卡片标题' },
      { name: 'subtitle', label: '副标题', type: 'string', defaultValue: '卡片副标题' },
      { name: 'content', label: '内容', type: 'textarea', defaultValue: '这是卡片内容' },
    ],
  },
  {
    type: 'Grid',
    label: '网格',
    icon: gridOutline,
    category: ComponentCategory.LAYOUT,
    defaultProps: {
      columns: 2,
      gap: 16,
    },
    propsSchema: [
      { name: 'columns', label: '列数', type: 'number', defaultValue: 2 },
      { name: 'gap', label: '间距', type: 'number', defaultValue: 16 },
    ],
  },

  // 表单组件
  {
    type: 'Input',
    label: '输入框',
    icon: createOutline,
    category: ComponentCategory.FORM,
    defaultProps: {
      label: '输入框',
      placeholder: '请输入内容',
      type: 'text',
      disabled: false,
      readonly: false,
    },
    propsSchema: [
      { name: 'label', label: '标签', type: 'string', defaultValue: '输入框' },
      { name: 'placeholder', label: '占位符', type: 'string', defaultValue: '请输入内容' },
      {
        name: 'type',
        label: '类型',
        type: 'select',
        defaultValue: 'text',
        options: [
          { label: '文本', value: 'text' },
          { label: '密码', value: 'password' },
          { label: '邮箱', value: 'email' },
          { label: '数字', value: 'number' },
        ],
      },
      { name: 'disabled', label: '禁用', type: 'boolean', defaultValue: false },
      { name: 'readonly', label: '只读', type: 'boolean', defaultValue: false },
    ],
  },
  {
    type: 'Checkbox',
    label: '复选框',
    icon: checkboxOutline,
    category: ComponentCategory.FORM,
    defaultProps: {
      label: '复选框',
      checked: false,
      disabled: false,
    },
    propsSchema: [
      { name: 'label', label: '标签', type: 'string', defaultValue: '复选框' },
      { name: 'checked', label: '选中', type: 'boolean', defaultValue: false },
      { name: 'disabled', label: '禁用', type: 'boolean', defaultValue: false },
    ],
  },
  {
    type: 'Toggle',
    label: '开关',
    icon: toggleOutline,
    category: ComponentCategory.FORM,
    defaultProps: {
      label: '开关',
      checked: false,
      disabled: false,
    },
    propsSchema: [
      { name: 'label', label: '标签', type: 'string', defaultValue: '开关' },
      { name: 'checked', label: '开启', type: 'boolean', defaultValue: false },
      { name: 'disabled', label: '禁用', type: 'boolean', defaultValue: false },
    ],
  },

  // 数据展示组件
  {
    type: 'List',
    label: '列表',
    icon: listOutline,
    category: ComponentCategory.DATA,
    defaultProps: {
      items: ['列表项 1', '列表项 2', '列表项 3'],
    },
    propsSchema: [
      { name: 'items', label: '列表项', type: 'array', defaultValue: ['列表项 1', '列表项 2', '列表项 3'] },
    ],
  },
  {
    type: 'Avatar',
    label: '头像',
    icon: personCircleOutline,
    category: ComponentCategory.DATA,
    defaultProps: {
      name: '用户',
      size: 64,
      showName: true,
    },
    propsSchema: [
      { name: 'name', label: '用户名', type: 'string', defaultValue: '用户' },
      { name: 'size', label: '大小', type: 'number', defaultValue: 64 },
      { name: 'showName', label: '显示名称', type: 'boolean', defaultValue: true },
    ],
  },
  {
    type: 'StatCard',
    label: '统计卡片',
    icon: statsChartOutline,
    category: ComponentCategory.DATA,
    defaultProps: {
      title: '总销售额',
      value: '¥128,000',
      change: '+12.5%',
      trend: 'up',
    },
    propsSchema: [
      { name: 'title', label: '标题', type: 'string', defaultValue: '总销售额' },
      { name: 'value', label: '数值', type: 'string', defaultValue: '¥128,000' },
      { name: 'change', label: '变化', type: 'string', defaultValue: '+12.5%' },
      {
        name: 'trend',
        label: '趋势',
        type: 'select',
        defaultValue: 'up',
        options: [
          { label: '上升', value: 'up' },
          { label: '下降', value: 'down' },
        ],
      },
    ],
  },

  // 自定义组件（使用项目中已有的组件）
  {
    type: 'WeatherCard',
    label: '天气卡片',
    icon: cloudUploadOutline,
    category: ComponentCategory.CUSTOM,
    defaultProps: {
      city: '上海',
      temperature: '22°C',
      weather: '晴天',
    },
    propsSchema: [
      { name: 'city', label: '城市', type: 'string', defaultValue: '上海' },
      { name: 'temperature', label: '温度', type: 'string', defaultValue: '22°C' },
      { name: 'weather', label: '天气', type: 'string', defaultValue: '晴天' },
    ],
  },
  {
    type: 'CalendarCard',
    label: '日历卡片',
    icon: calendarOutline,
    category: ComponentCategory.CUSTOM,
    defaultProps: {
      showLunar: true,
    },
    propsSchema: [
      { name: 'showLunar', label: '显示农历', type: 'boolean', defaultValue: true },
    ],
  },
];

