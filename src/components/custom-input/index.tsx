import { get, set } from 'lodash';
import React, { useState, useEffect } from 'react';
import { IonInput, IonIcon } from '@ionic/react';
import { eye, eyeOff } from 'ionicons/icons';
import './index.scss';

const CustomInput: React.FC<any> = ({
  children,
  className = '',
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
  labelPlacement = 'stacked',
  type = 'text',
  value,
  onInputChange,
  required = false,
  requiredMassage,
  maxlength,
  mode = 'ios',
  minlength,
  placeholder,
  setValue = () => { },
  setTouched = () => { },
  ...props
}) => {
  const [error, setError] = useState('');
  const [showValue, setShowValue] = useState(false);

  const validateInput = (value: string) => {
    if (required && !value) {
      return requiredMassage;
    }
    return onInputChange ? onInputChange(value) : null;
  };

  const handleInputChange = (e: any) => {
    const inputValue = e.target.value;
    setTouched(true);
    const errorMassage = validateInput(inputValue);
    setError(errorMassage || '');
    handleWarningData({ id, message: errorMassage || '' });
    onIonInput(inputValue);
  };

  const handleIonBlur = () => {
    if (form) {
      const formValue = get(form, id);
      const errorMassage = validateInput(formValue);
      setError(errorMassage || '');
      handleWarningData({ id, message: errorMassage || '' });
    }
  };

  const toggleValueVisibility = () => {
    setShowValue((prev) => !prev);
  };

  const onIonInput = (inputValue: string | null | undefined) => {
    if (form) {
      set(form, id, inputValue);
      setValue(form);
    } else {
      setValue(inputValue);
    }
  };

  useEffect(() => {
    handleIonBlur();
    handleInputChange({ target: { value } });
  }, [value]);

  return (
    <div>
      <IonInput
        className={ `${error && isTouched ? 'ion-invalid ion-isTouched red-label' : ''} ${required ? 'required-label' : ''} hidder-border input-field ${className}` }
        label={ label }
        counter={ counter }
        counterFormatter={ counterFormatter }
        clearInput={ clearInput }
        type={ showValue ? 'text' : type }
        labelPlacement={ labelPlacement }
        errorText=' '
        value={ value }
        onIonChange={ handleInputChange }
        onIonInput={ (e) => onIonInput(e.detail.value) }
        maxlength={ maxlength }
        minlength={ minlength }
        mode={ mode }
        onIonBlur={ handleIonBlur }
        placeholder={ placeholder }
        required={ required }
        disabled={ disabled }
      >
        { children }
        { icon && <IonIcon aria-hidden='true' slot='start' icon={ icon } /> }
        { isEye && (
          <IonIcon
            className='eye-icon'
            slot='end'
            icon={ showValue ? eye : eyeOff }
            onClick={ toggleValueVisibility }
          />
        ) }
      </IonInput>
      { error && isTouched && <div style={ { color: 'red', fontSize: '12px' } }>{ error }</div> }
    </div>
  );
};

export default CustomInput;