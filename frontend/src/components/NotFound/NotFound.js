import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import classes from './notFound.module.css';

export default function NotFound({
  message = 'Nothing found',
  icon = 'notFound',
  linkRoute = '/',
  linkText = 'Go To Home Page',
  linkIcon = 'home',
}) {
  return (
    <div className={classes.container}>
      <Icon name={icon} size="xl" />
      <p>{message}</p>
      <Button to={linkRoute} text={linkText} icon={linkIcon} />
    </div>
  );
}
