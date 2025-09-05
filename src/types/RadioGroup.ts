export interface RadioOption {
  value: string;
  label: string;
  ariaLabel?: string;
}

export interface RadioGroupProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  className?: string;
}


