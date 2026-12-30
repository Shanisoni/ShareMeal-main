import classes from './starRating.module.css';

const pictureFor = (stars, number) => {
  if (stars >= number) return 'full';
  return stars >= number - 0.5 ? 'half' : 'empty';
};

export default function StarRating({ stars, size = 18 }) {
  return (
    <div
      className={classes.rating}
      role="img"
      aria-label={`${stars} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map(number => (
        <img
          key={number}
          src={`/star-${pictureFor(stars, number)}.svg`}
          width={size}
          height={size}
          alt=""
        />
      ))}
    </div>
  );
}
