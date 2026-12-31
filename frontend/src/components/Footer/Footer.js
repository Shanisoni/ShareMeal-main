import { Link } from 'react-router-dom';
import { EMAIL, SOCIAL } from '../../constants/contact';
import Icon from '../Icon/Icon';
import classes from './footer.module.css';

const EXPLORE = [
  ['/homepage', 'Find food'],
  ['/admin/addFood', 'Donate food'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Footer() {
  return (
    <footer className={classes.footer}>
      <div className={classes.columns}>
        <div className={classes.about}>
          <Link to="/" className={classes.logo}>
            <img src="/images/logo.svg" alt="" width="34" height="32" />
            ShareMeal
          </Link>
          <p>Got extra food? Someone nearby could use it.</p>
        </div>

        <nav aria-label="Explore">
          <h2>Explore</h2>
          <ul>
            {EXPLORE.map(([route, name]) => (
              <li key={route}>
                <Link to={route}>{name}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className={classes.contact}>
          <h2>Get in touch</h2>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <div className={classes.social}>
            {SOCIAL.map(({ name, url, icon }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
              >
                <Icon name={icon} size="md" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <p className={classes.copyright}>
        © {new Date().getFullYear()} ShareMeal
      </p>
    </footer>
  );
}
