import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Icon from '../Icon/Icon';
import classes from './search.module.css';

const TYPING_PAUSE = 400;

/** Searches while the visitor types, or at once with Enter. */
export default function Search({
  searchRoute = '/search/',
  defaultRoute = '/homepage',
  placeholder = 'Search food, city or locality',
}) {
  const { searchTerm = '' } = useParams();
  const [term, setTerm] = useState(searchTerm);
  const navigate = useNavigate();
  const timer = useRef();
  const input = useRef();

  // Follows the address, but does not remove a space that was just typed.
  useEffect(() => {
    setTerm(old => (old.trim() === searchTerm ? old : searchTerm));
  }, [searchTerm]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = value => {
    clearTimeout(timer.current);
    const text = value.trim();
    if (text === searchTerm) return;
    navigate(text ? searchRoute + encodeURIComponent(text) : defaultRoute, {
      // One step back leaves the search, not one step for every letter.
      replace: Boolean(searchTerm),
    });
  };

  const type = value => {
    setTerm(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => search(value), TYPING_PAUSE);
  };

  const clear = () => {
    setTerm('');
    search('');
    input.current.focus();
  };

  return (
    <form
      className={classes.container}
      role="search"
      onSubmit={event => {
        event.preventDefault();
        search(term);
      }}
    >
      <Icon name="search" size="md" />
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={event => type(event.target.value)}
        value={term}
      />
      {term && (
        <button type="button" aria-label="Clear search" onClick={clear}>
          <Icon name="close" size="md" />
        </button>
      )}
    </form>
  );
}
