import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './backLink.module.css';

export default function BackLink({ to, name }) {
  return (
    <Link to={to} className={classes.link} aria-label={`Back to ${name}`}>
      <Icon name="previous" />
      {name}
    </Link>
  );
}
