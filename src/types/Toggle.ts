export interface ToggleProps {
  label?: string;
  required?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  enableOnOffLabels?: boolean;
  className?: string;
  ariaLabel?: string;
}


