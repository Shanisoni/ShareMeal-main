import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './button.module.css';

/**
 * One button for the whole app. With "to" it is a link that looks the same.
 * variant: action (main button), primary or highlight
 */
export default function Button({
  text,
  icon,
  to,
  variant = 'action',
  type = 'button',
  onClick,
  disabled,
}) {
  const className = `${classes.button} ${classes[variant]}`;
  const content = (
    <>
      {icon && <Icon name={icon} size="md" />}
      {text}
    </>
  );

  return to ? (
    <Link to={to} className={className}>
      {content}
    </Link>
  ) : (
    <button
      className={className}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
