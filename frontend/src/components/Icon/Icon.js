import { ICONS } from './icons';
import classes from './icon.module.css';

/**
 * Use label only when the icon stands alone. Next to a text it is decoration,
 * and screen readers skip it.
 */
export default function Icon({ name, size = 'sm', filled, label }) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      className={`${classes.icon} ${classes[size]} ${
        filled ? classes.filled : ''
      }`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
