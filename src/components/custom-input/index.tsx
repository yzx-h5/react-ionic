import { get, set } from 'lodash';
import React, { useState, useEffect } from 'react';
import { IonInput, IonIcon } from '@ionic/react';

import { eye, eyeOff } from 'ionicons/icons';
import './index.scss'
const CustomInput: React.FC<any> = ({
  children,
  className,
  counter,
  counterFormatter,
  clearInput,
  disabled,
  form,
  handleWarningData = () => { },
  id,
  icon,
  isEye = false,
  isTouched,
  label,
  type = 'text',
  value,
  onInputChange,
  required = false,
  requiredMassage,
  maxlength,
  minlength,
  placeholder,
  setValue = () => { },
  setTouched = () => { },
  ...props }) => {
  const [error, setError] = useState('');
  const [showValue, setShowValue] = useState(false);

  const handleInputChange = (e: any, isTouched: boolean) => {
    setTouched(isTouched);
    const value = e.target.value;
    const errorMassage = onInputChange ? onInputChange(value) : null;
    if (errorMassage) {
      setError(errorMassage);
      handleWarningData({ id, message: errorMassage })
      return
    }
    setError('');
    handleWarningData({ id, message: '' })
  };

  const handleIonBlur = () => {
    if(form) {
      if (required && !get(form, id)) {
        setTouched(true);
        setError(requiredMassage);
        handleWarningData({ id, message: requiredMassage });
      }
      return
    }
    if (required && !value) {
      setTouched(true);
      setError(requiredMassage);
      handleWarningData({ id, message: requiredMassage });
    }
  };
  

  const toggleValueVisibility = () => {
    setShowValue(!showValue);
  };

  const onIonInput = (value: string | null | undefined) => {
    if(form) {
      set(form, id, value);
      setValue(form);
      return value;
    }
    setValue(value);
    return value;
  };
  
  useEffect(() => {
    handleIonBlur();
    handleInputChange({ target: { value } }, (required && !value) ? false : true);
    return () => {
    };
  }, []);

  return (
    <div>
      <IonInput
        className={ `${(error && isTouched) && 'ion-invalid ion-isTouched red-label'} ${required && 'required-label'} hidder-border input-field ${className}` }
        label={ label }
        counter={ counter }
        counterFormatter={ counterFormatter }
        clearInput={ clearInput }
        type={ showValue ? 'text' : type }
        labelPlacement='floating'
        errorText=' '
        value={ value }
        onIonChange={ (e) => handleInputChange(e, true) }
        onIonInput={ (e) => onIonInput(e.detail.value)  }
        maxlength={ maxlength }
        minlength={ minlength }
        onIonBlur={ handleIonBlur }
        placeholder={ placeholder }
        required={ required }
        disabled={ disabled }
      >
        { children && children }
        { icon && (
          <IonIcon
            aria-hidden="true"
            slot='start'
            icon={ icon }
          />
        ) }
        { isEye && (
          <IonIcon
            className='eye-icon'
            slot='end'
            icon={ showValue ? eye : eyeOff }
            onClick={ toggleValueVisibility }
          />
        ) }
      </IonInput>
      { (error && isTouched) && <div style={ { color: 'red', fontSize: '12px' } }>{ error }</div> }
    </div>
  );
};

export default CustomInput;
