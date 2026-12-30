import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import classes from './loading.module.css';

/** Shown while a page loads, or when loading failed. */
export default function Loading({ error, onRetry }) {
  if (error) {
    return (
      <div className={classes.container} role="alert">
        <Icon name="warning" size="xl" />
        <p>{error}</p>
        <Button text="Try again" icon="retry" onClick={onRetry} />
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
