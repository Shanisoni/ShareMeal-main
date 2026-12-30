import Icon from '../Icon/Icon';
import classes from './inputContainer.module.css';

export default function InputContainer({
  label,
  icon,
  htmlFor,
  error,
  children,
}) {
  return (
    <div className={classes.container}>
      <label className={classes.label} htmlFor={htmlFor}>
        {icon && <Icon name={icon} />}
        {label}
      </label>
      {children}
      {error && (
        <p className={classes.error} id={`${htmlFor}-error`} role="alert">
          <Icon name="warning" />
          {error}
        </p>
      )}
    </div>
  );
}
