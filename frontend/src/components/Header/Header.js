import { useEffect, useState } from 'react';
import { FaShoppingCart } from 'react-icons/fa';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import classes from './header.module.css';

export default function Header() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  const handleLogout = () => {
    setMenuOpen(false);
    navigate('/');
    logout();
  };

  const pages = [
    ['/', 'Home'],
    ['/homepage', 'Foods'],
    ['/about', 'About'],
    ['/contact', 'Contact'],
    ...(user ? [['/dashboard', 'Dashboard']] : []),
  ];

  return (
    <header className={classes.header}>
      <div className={classes.container}>
        <Link to="/" className={classes.logo}>
          <img src="/images/logo.png" alt="" width="50" height="50" />
          ShareMeal
        </Link>

        <nav
          id="main-menu"
          className={`${classes.menu} ${menuOpen ? classes.open : ''}`}
        >
          {pages.map(([route, name]) => (
            <NavLink
              key={route}
              to={route}
              end
              className={({ isActive }) => (isActive ? classes.active : '')}
            >
              {name}
            </NavLink>
          ))}
          <span className={classes.account}>
            {user ? (
              <>
                <Link to="/profile" className={classes.username}>
                  {user.name}
                </Link>
                <button className={classes.accountButton} onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <Link to="/login" className={classes.accountButton}>
                Login
              </Link>
            )}
          </span>
        </nav>

        <Link
          to="/cart"
          className={classes.cart}
          aria-label={`Cart, ${cart.totalCount} items`}
        >
          <FaShoppingCart aria-hidden="true" />
          {cart.totalCount > 0 && <span>{cart.totalCount}</span>}
        </Link>

        <button
          className={classes.hamburger}
          onClick={() => setMenuOpen(open => !open)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>
    </header>
  );
}
