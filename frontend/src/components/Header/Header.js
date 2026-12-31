import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { PAGES } from '../../constants/pages';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import Icon from '../Icon/Icon';
import SideMenu from '../SideMenu/SideMenu';
import classes from './header.module.css';

// The same width as in header.module.css
const WIDE_SCREEN = '(min-width: 66.3125em)';

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(closeMenu, [closeMenu, pathname]);

  // A tablet that is turned sideways gets the normal menu instead.
  useEffect(() => {
    const wideScreen = window.matchMedia(WIDE_SCREEN);
    wideScreen.addEventListener('change', closeMenu);
    return () => wideScreen.removeEventListener('change', closeMenu);
  }, [closeMenu]);

  const handleLogout = () => {
    closeMenu();
    navigate('/');
    logout();
  };

  const pages = PAGES.filter(({ forMembers }) => user || !forMembers);

  return (
    <header className={classes.header}>
      <div className={classes.container}>
        <Link to="/" className={classes.logo}>
          <img src="/images/logo.svg" alt="" width="38" height="36" />
          ShareMeal
        </Link>

        <nav className={classes.menu} aria-label="Pages">
          {pages.map(({ to, name, area }) => (
            <Link
              key={to}
              to={to}
              className={area.test(pathname) ? classes.active : ''}
              aria-current={area.test(pathname) ? 'page' : undefined}
            >
              {name}
            </Link>
          ))}
          <span className={classes.account}>
            {user ? (
              <>
                <Link to="/profile" className={classes.username}>
                  {user.name}
                </Link>
                <button
                  className={`${classes.accountButton} ${classes.logout}`}
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link to="/login" className={classes.accountButton}>
                Log in
              </Link>
            )}
          </span>
        </nav>

        <Link
          to="/cart"
          className={classes.cart}
          aria-label={`Cart, ${cart.totalCount} items`}
        >
          <Icon name="cart" size="lg" />
          {cart.totalCount > 0 && <span>{cart.totalCount}</span>}
        </Link>

        <button
          className={classes.hamburger}
          onClick={() => setMenuOpen(true)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="side-menu"
        >
          <Icon name="menu" size="lg" />
        </button>
      </div>

      <SideMenu
        open={menuOpen}
        onClose={closeMenu}
        pages={pages}
        user={user}
        onLogout={handleLogout}
      />
    </header>
  );
}
