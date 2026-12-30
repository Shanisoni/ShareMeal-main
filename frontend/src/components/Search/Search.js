import { useEffect, useState } from 'react';
import { BiSearchAlt } from 'react-icons/bi';
import { useNavigate, useParams } from 'react-router-dom';
import classes from './search.module.css';

export default function Search({
  searchRoute = '/search/',
  defaultRoute = '/homepage',
  placeholder = 'Search food, city or locality',
}) {
  const [term, setTerm] = useState('');
  const navigate = useNavigate();
  const { searchTerm } = useParams();

  useEffect(() => {
    setTerm(searchTerm ?? '');
  }, [searchTerm]);

  const search = event => {
    event.preventDefault();
    const text = term.trim();
    navigate(text ? searchRoute + encodeURIComponent(text) : defaultRoute);
  };

  return (
    <form className={classes.container} role="search" onSubmit={search}>
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={event => setTerm(event.target.value)}
        value={term}
      />
      <button type="submit" aria-label="Search">
        <BiSearchAlt size={26} aria-hidden="true" />
      </button>
    </form>
  );
}
