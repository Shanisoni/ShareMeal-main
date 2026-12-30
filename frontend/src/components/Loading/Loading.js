import Button from '../Button/Button';
import classes from './loading.module.css';

/** Shown while a page loads, or when loading failed. */
export default function Loading({ error, onRetry }) {
  if (error) {
    return (
      <div className={classes.container} role="alert">
        <p>{error}</p>
        <Button text="Try again" onClick={onRetry} />
      </div>
    );
  }

  return (
    <div className={classes.container} role="status">
      <span className={classes.spinner} />
      <p>Loading...</p>
    </div>
  );
}
