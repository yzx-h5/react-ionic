import React from 'react';
import { IonLabel, IonRadioGroup, IonRadio } from '@ionic/react';
import './index.scss';

interface RadioOption {
  value: string;
  label: string;
  ariaLabel?: string;
}

interface RadioGroupProps {
  label?: string;
  required?: boolean;
  value: string;
  onChange: (value: string) => void;
  options: RadioOption[];
  className?: string;
}

const RadioGroup: React.FC<RadioGroupProps> = ({
  label,
  required = false,
  value,
  onChange,
  options,
  className = ''
}) => {
  const handleChange = (e: any) => {
    onChange(e.detail.value);
  };

  return (
    <div className={`radio-group-container ${className}`}>
      {label && (
        <IonLabel className='radio-group-label'>
          {label}
          {required && <span className='required-asterisk'>*</span>}
        </IonLabel>
      )}
      <IonRadioGroup value={value} onIonChange={handleChange}>
        {options.map((option) => (
          <IonRadio
            key={option.value}
            value={option.value}
            aria-label={option.ariaLabel || option.label}
          >
            {option.label}
          </IonRadio>
        ))}
      </IonRadioGroup>
    </div>
  );
};

export default RadioGroup; 