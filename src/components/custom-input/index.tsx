import React, { useState, useEffect } from 'react';
import { get, set } from 'lodash';
import { IonInput, IonIcon } from '@ionic/react';
import { eye, eyeOff } from 'ionicons/icons';
import { CustomInputProps } from '@/types/CustomInput';
import './index.scss';

const CustomInput: React.FC<CustomInputProps> = ({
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
  isTouched = false,
  label,
  labelPlacement = 'stacked',
  type = 'text',
  value = '',
  onInputChange,
  required = false,
  requiredMessage = 'This field is required',
  maxlength,
  minlength,
  mode = 'ios',
  placeholder,
  setValue = () => { },
  setTouched = () => { },
}) => {
  const [error, setError] = useState('');
  const [showValue, setShowValue] = useState(false);

  const validateInput = (inputValue: string): string | null => {
    if (required && !inputValue) {
      return requiredMessage;
    }
    return onInputChange ? onInputChange(inputValue) : null;
  };

  const updateErrorState = (inputValue: string) => {
    const errorMessage = validateInput(inputValue);
    setError(errorMessage || '');
    handleWarningData({ id, message: errorMessage || '' });
  };

  const handleInputChange = (e: CustomEvent) => {
    const inputValue = (e.target as HTMLIonInputElement).value as string;
    setTouched(true);
    updateErrorState(inputValue);
    syncFormValue(inputValue);
  };

  const handleBlur = () => {
    const formValue = form ? get(form, id as string, value) : value;
    updateErrorState(formValue as string);
  };

  const syncFormValue = (inputValue: string | null | undefined) => {
    if (form) {
      const newForm = { ...form };
      set(newForm, id as string, inputValue);
      setValue(newForm);
    } else {
      setValue(inputValue);
    }
  };

  const toggleVisibility = () => setShowValue((prev) => !prev);
  useEffect(() => {
    if (isTouched) {
      const formValue = form ? get(form, id as string, value) : value;
      updateErrorState(formValue as string);
    }
  }, [value, isTouched]);

  return (
    <div>
      <IonInput
        className={ `${error && isTouched ? 'ion-invalid ion-isTouched red-label' : ''} 
          ${required ? 'required-label' : ''} hidder-border input-field ${className}` }
        label={ label }
        counter={ counter }
        counterFormatter={ counterFormatter }
        clearInput={ clearInput }
        type={ showValue ? 'text' : (type as any) }
        labelPlacement={ labelPlacement }
        errorText=' '
        value={ value }
        onIonChange={ handleInputChange }
        onIonBlur={ handleBlur }
        maxlength={ maxlength }
        minlength={ minlength }
        mode={ mode }
        placeholder={ placeholder }
        required={ required }
        disabled={ disabled }
      >
        { children }
        { icon && <IonIcon aria-hidden='true' slot='start' icon={ icon } /> }
        { (isEye) && (
          <IonIcon
            className='eye-icon'
            slot='end'
            icon={ showValue ? eye : eyeOff }
            onClick={ toggleVisibility }
          />
        ) }
      </IonInput>
      { isTouched && error && <div className='error-label'>{ error }</div> }
    </div>
  );
};

export default CustomInput;
