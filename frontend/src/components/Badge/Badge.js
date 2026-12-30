import Icon from '../Icon/Icon';
import classes from './badge.module.css';

/** tone: neutral, success, warning, danger or info */
export default function Badge({ icon, tone = 'neutral', children }) {
  return (
    <span className={`${classes.badge} ${classes[tone]}`}>
      {icon && <Icon name={icon} />}
      {children}
    </span>
  );
}
