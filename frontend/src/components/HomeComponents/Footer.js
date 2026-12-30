import { Link } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './home.module.css';

const LINKS = [
  { name: 'X', url: 'https://x.com/shani_soni__', icon: 'x' },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/shani_soni__/',
    icon: 'instagram',
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/shanisoni/',
    icon: 'linkedin',
  },
];

export default function Footer() {
  return (
    <footer className={classes.footer}>
      <Link to="/" className={classes.footerLogo}>
        <img src="/images/logo.png" alt="" width="48" height="48" />
        ShareMeal
      </Link>
      <p>
        © {new Date().getFullYear()} ShareMeal — <Icon name="email" />{' '}
        <a href="mailto:shanisoni7084@gmail.com">shanisoni7084@gmail.com</a>
      </p>
      <div className={classes.social}>
        {LINKS.map(({ name, url, icon }) => (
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
    </footer>
  );
}
