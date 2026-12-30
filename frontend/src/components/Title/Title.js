import classes from './title.module.css';

export default function Title({ title, as: Heading = 'h1' }) {
  return <Heading className={classes.title}>{title}</Heading>;
}
