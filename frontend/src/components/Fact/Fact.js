import Icon from '../Icon/Icon';
import classes from './fact.module.css';

/** One line of a <Facts> list: an icon, a name and its value. */
export default function Fact({ icon, name, children }) {
  return (
    <>
      <dt className={classes.name}>
        <Icon name={icon} />
        {name}
      </dt>
      <dd className={classes.value}>{children}</dd>
    </>
  );
}

export function Facts({ children }) {
  return <dl className={classes.facts}>{children}</dl>;
}
