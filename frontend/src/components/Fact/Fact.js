import classes from './fact.module.css';

/** One line of a <Facts> list: a name and its value. */
export default function Fact({ name, children }) {
  return (
    <>
      <dt className={classes.name}>{name}</dt>
      <dd className={classes.value}>{children}</dd>
    </>
  );
}

export function Facts({ children }) {
  return <dl className={classes.facts}>{children}</dl>;
}
