import { forwardRef, useId } from 'react';
import InputContainer from '../InputContainer/InputContainer';
import classes from './input.module.css';

const DEFAULT_MESSAGES = {
  required: 'This field is required',
  minLength: 'This is too short',
};

const Input = forwardRef(function Input(
  { label, type = 'text', error, multiline, ...field },
  ref
) {
  const id = useId();
  const message =
    error && (error.message || DEFAULT_MESSAGES[error.type] || 'Not valid');
  const Field = multiline ? 'textarea' : 'input';

  return (
    <InputContainer label={label} htmlFor={id} error={message}>
      <Field
        {...field}
        id={id}
        ref={ref}
        type={multiline ? undefined : type}
        className={type === 'checkbox' ? classes.checkbox : classes.input}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
    </InputContainer>
  );
});

export default Input;
