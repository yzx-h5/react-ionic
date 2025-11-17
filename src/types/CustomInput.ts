import React from 'react';
import { WarningData } from '@/redux/types';

export interface CustomInputProps {
  children?: React.ReactNode;
  className?: string;
  counter?: boolean;
  counterFormatter?: (inputLength: number, maxLength: number) => string;
  clearInput?: boolean;
  disabled?: boolean;
  form?: Record<string, unknown>;
  handleWarningData?: (data: WarningData) => void;
  fill?: 'outline' | 'solid' | 'clear';
  id?: string;
  icon?: string;
  isEye?: boolean;
  isTouched?: boolean;
  label?: string;
  labelPlacement?: 'stacked' | 'fixed' | 'floating';
  type?: string;
  value?: string;
  onInputChange?: (value: any) => any;
  required?: boolean;
  requiredMessage?: string;
  maxlength?: number;
  minlength?: number;
  mode?: 'ios' | 'md';
  placeholder?: string;
  setValue?: (value: any) => void;
  setTouched?: (touched: boolean) => void;
}

