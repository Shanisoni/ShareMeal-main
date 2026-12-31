import { Link } from 'react-router-dom';
import { CONTACT_LINKS } from '../../constants/contact';
import Icon from '../Icon/Icon';
import classes from './footer.module.css';

const PAGES = [
  ['/homepage', 'Find food'],
  ['/admin/addFood', 'Donate food'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];

export default function Footer() {
  return (
    <footer className={classes.footer}>
      <div className={classes.row}>
        <Link to="/" className={classes.logo}>
          <img src="/images/logo.svg" alt="" width="34" height="32" />
          <span>
            ShareMeal
            <small>© {new Date().getFullYear()}</small>
          </span>
        </Link>

        <nav className={classes.pages} aria-label="Footer">
          {PAGES.map(([route, name]) => (
            <Link key={route} to={route}>
              {name}
            </Link>
          ))}
        </nav>

        <ul className={classes.contact}>
          {CONTACT_LINKS.map(({ name, url, icon }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={name}
              >
                <Icon name={icon} size="md" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
