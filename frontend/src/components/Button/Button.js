import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './button.module.css';

/**
 * One button for the whole app. With "to" it is a link that looks the same.
 * variant: primary (one per page if possible) or outline
 */
export default function Button({
  text,
  icon,
  to,
  variant = 'primary',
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
    <Link to={to} className={className} onClick={onClick}>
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
