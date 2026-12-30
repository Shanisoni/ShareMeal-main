import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './pagination.module.css';

/** The page number from the address, for example 2 for "?page=2". */
export const usePage = () => {
  const [params] = useSearchParams();
  const page = Number(params.get('page'));
  return Number.isInteger(page) && page > 0 ? page : 1;
};

export default function Pagination({ page, pages }) {
  if (pages <= 1) return null;

  return (
    <nav className={classes.container} aria-label="Pages">
      {page > 1 && (
        <Link to={`?page=${page - 1}`}>
          <Icon name="previous" />
          Previous
        </Link>
      )}
      <span>
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Link to={`?page=${page + 1}`}>
          Next
          <Icon name="next" />
        </Link>
      )}
    </nav>
  );
}
