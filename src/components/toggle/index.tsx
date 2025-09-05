import React from 'react';
import { IonLabel, IonToggle } from '@ionic/react';
import type { ToggleCustomEvent } from '@ionic/core';
import './index.scss';
import type { ToggleProps } from '@/types/Toggle';

const Toggle: React.FC<ToggleProps> = ({
  label,
  required = false,
  checked,
  onChange,
  disabled = false,
  className = '',
  enableOnOffLabels = false,
  ariaLabel
}) => {
  const handleChange = (e: ToggleCustomEvent) => {
    onChange(e.detail.checked);
  };

  return (
    <div className={`toggle-container ${className}`}>
      {label && (
        <IonLabel className='toggle-label'>
          {label}
          {required && <span className='required-asterisk'>*</span>}
        </IonLabel>
      )}
      <IonToggle
        checked={checked}
        disabled={disabled}
        onIonChange={handleChange}
        enableOnOffLabels={enableOnOffLabels}
        aria-label={ariaLabel || label || 'toggle'}
      />
    </div>
  );
};

export default Toggle;


