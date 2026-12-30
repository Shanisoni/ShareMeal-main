import { NavLink } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './tags.module.css';

export default function Tags({ tags, forFoodPage }) {
  return (
    <div className={`${classes.container} ${forFoodPage ? classes.start : ''}`}>
      {tags.map(tag => (
        <NavLink
          key={tag.name}
          to={
            tag.name === 'All'
              ? '/homepage'
              : `/tag/${encodeURIComponent(tag.name)}`
          }
          className={({ isActive }) => (isActive ? classes.active : '')}
        >
          <Icon name={tag.name === 'All' ? 'food' : 'city'} />
          {tag.name}
          {!forFoodPage && ` (${tag.count})`}
        </NavLink>
      ))}
    </div>
  );
}
