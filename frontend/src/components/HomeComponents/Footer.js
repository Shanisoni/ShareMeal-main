import { FaInstagram, FaLinkedinIn, FaTwitter } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import classes from './home.module.css';

const LINKS = [
  { name: 'X', url: 'https://x.com/shani_soni__', Icon: FaTwitter },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/shani_soni__/',
    Icon: FaInstagram,
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/in/shanisoni/',
    Icon: FaLinkedinIn,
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
        © {new Date().getFullYear()} ShareMeal —{' '}
        <a href="mailto:shanisoni7084@gmail.com">shanisoni7084@gmail.com</a>
      </p>
      <div className={classes.social}>
        {LINKS.map(({ name, url, Icon }) => (
          <a
            key={name}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={name}
          >
            <Icon aria-hidden="true" />
          </a>
        ))}
      </div>
    </footer>
  );
}
