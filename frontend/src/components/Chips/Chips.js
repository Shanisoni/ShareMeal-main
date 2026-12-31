import { NavLink } from 'react-router-dom';
import classes from './chips.module.css';

/** Filters above a list. items: { to, name, count } */
export default function Chips({ label, items }) {
  return (
    <nav className={classes.chips} aria-label={label}>
      {items.map(({ to, name, count }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) => (isActive ? classes.active : '')}
        >
          {name}
          {count !== undefined && <span>{count}</span>}
        </NavLink>
      ))}
    </nav>
  );
}
