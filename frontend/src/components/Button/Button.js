import classes from './button.module.css';

export default function Button({ type = 'button', text, onClick, disabled }) {
  return (
    <button
      className={classes.button}
      type={type}
      onClick={onClick}
      disabled={disabled}
    >
      {text}
    </button>
  );
}
