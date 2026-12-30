import { forwardRef, useId, useState } from 'react';
import Icon from '../Icon/Icon';
import InputContainer from '../InputContainer/InputContainer';
import classes from './input.module.css';

const DEFAULT_MESSAGES = {
  required: 'This field is required',
  minLength: 'This is too short',
};

const Input = forwardRef(function Input(
  { label, icon, type = 'text', error, multiline, ...field },
  ref,
) {
  const id = useId();
  const [isVisible, setIsVisible] = useState(false);
  const isPassword = type === 'password';
  const message =
    error && (error.message || DEFAULT_MESSAGES[error.type] || 'Not valid');
  const Field = multiline ? 'textarea' : 'input';

  return (
    <InputContainer label={label} icon={icon} htmlFor={id} error={message}>
      <div className={classes.field}>
        <Field
          {...field}
          id={id}
          ref={ref}
          type={multiline ? undefined : isVisible ? 'text' : type}
          className={type === 'checkbox' ? classes.checkbox : classes.input}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {isPassword && (
          <button
            type="button"
            className={classes.toggle}
            onClick={() => setIsVisible(visible => !visible)}
            aria-label={isVisible ? 'Hide password' : 'Show password'}
          >
            <Icon name={isVisible ? 'hide' : 'show'} size="md" />
          </button>
        )}
      </div>
    </InputContainer>
  );
});

export default Input;
