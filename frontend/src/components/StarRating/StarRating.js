import Icon from '../Icon/Icon';
import classes from './starRating.module.css';

const STARS = [1, 2, 3, 4, 5];

export default function StarRating({ stars }) {
  return (
    <div
      className={classes.rating}
      role="img"
      aria-label={`${stars} out of 5 stars`}
    >
      <div className={classes.row}>
        {STARS.map(star => (
          <Icon key={star} name="star" size="md" />
        ))}
      </div>
      {/* The same stars, filled, and cut off at the rating. */}
      <div
        className={`${classes.row} ${classes.full}`}
        style={{ width: `${(stars / STARS.length) * 100}%` }}
      >
        {STARS.map(star => (
          <Icon key={star} name="star" size="md" filled />
        ))}
      </div>
    </div>
  );
}
