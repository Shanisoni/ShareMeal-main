import BackLink from '../BackLink/BackLink';
import classes from './title.module.css';

/**
 * The title of a page, or of a card with as="h2".
 * back: { to, name } of the page above. children: search or buttons beside it.
 */
export default function Title({ title, as = 'h1', back, children }) {
  if (as === 'h2') return <h2 className={classes.small}>{title}</h2>;

  return (
    <div className={classes.top}>
      {back && <BackLink {...back} />}
      <div className={classes.row}>
        <h1>{title}</h1>
        {children}
      </div>
    </div>
  );
}
