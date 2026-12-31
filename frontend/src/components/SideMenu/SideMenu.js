import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Button from '../Button/Button';
import Icon from '../Icon/Icon';
import classes from './sideMenu.module.css';

/**
 * The menu of phones and tablets. It is a dialog, so the browser keeps the
 * keyboard inside it, closes it with Escape and goes back to the menu button.
 */
export default function SideMenu({ open, onClose, pages, user, onLogout }) {
  const { pathname } = useLocation();
  const dialog = useRef();
  const title = useRef();

  useEffect(() => {
    if (!open) {
      dialog.current.close();
      return;
    }
    dialog.current.showModal();
    // Screen readers start at the title, and no button looks selected.
    title.current.focus();
  }, [open]);

  const closeOutside = event => {
    if (event.target === dialog.current) onClose();
  };

  return (
    <dialog
      ref={dialog}
      id="side-menu"
      className={classes.menu}
      aria-label="Menu"
      onClose={onClose}
      onClick={closeOutside}
    >
      <div className={classes.content}>
        <div className={classes.top}>
          <h2 ref={title} tabIndex={-1}>
            Menu
          </h2>
          <button
            type="button"
            className={classes.close}
            aria-label="Close menu"
            onClick={onClose}
          >
            <Icon name="close" size="lg" />
          </button>
        </div>

        {user && (
          <Link to="/profile" className={classes.user} onClick={onClose}>
            <strong>{user.name}</strong>
            <small>{user.email}</small>
          </Link>
        )}

        <nav className={classes.pages} aria-label="Pages">
          {pages.map(({ to, name, area }) => (
            <Link
              key={to}
              to={to}
              className={area.test(pathname) ? classes.active : ''}
              aria-current={area.test(pathname) ? 'page' : undefined}
              onClick={onClose}
            >
              {name}
            </Link>
          ))}
        </nav>

        <div className={classes.bottom}>
          {user ? (
            <Button text="Log out" variant="outline" onClick={onLogout} />
          ) : (
            <>
              <Button to="/login" text="Log in" onClick={onClose} />
              <Button
                to="/register"
                text="Sign up"
                variant="outline"
                onClick={onClose}
              />
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
