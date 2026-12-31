import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Chips from '../../components/Chips/Chips';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Search from '../../components/Search/Search';
import Thumbnails from '../../components/Thumbnails/Thumbnails';
import Title from '../../components/Title/Title';
import { useLoad } from '../../hooks/useLoad';
import {
  getAll,
  getAllByTag,
  getAllTags,
  search,
} from '../../services/foodService';
import page from '../../styles/page.module.css';
import classes from './homePage.module.css';

export default function HomePage() {
  const { searchTerm, tag } = useParams();
  const pageNumber = usePage();
  const tags = useLoad(getAllTags);
  const foods = useLoad(
    useCallback(() => {
      if (tag) return getAllByTag(tag, pageNumber);
      return searchTerm ? search(searchTerm, pageNumber) : getAll(pageNumber);
    }, [searchTerm, tag, pageNumber]),
    { keepOld: true }
  );

  return (
    <div className={page.page}>
      <Title title="Available food">
        <Search />
      </Title>
      {tags.data && (
        <Chips
          label="Cities"
          items={tags.data.map(({ name, count }) => ({
            to:
              name === 'All' ? '/homepage' : `/tag/${encodeURIComponent(name)}`,
            name,
            count,
          }))}
        />
      )}
      {searchTerm && foods.data?.total > 0 && (
        <p className={classes.found} role="status">
          {foods.data.total} found for "{searchTerm}"
        </p>
      )}
      {!foods.data ? (
        <Loading error={foods.error} onRetry={foods.retry} />
      ) : foods.data.items.length === 0 ? (
        <NotFound
          message={
            searchTerm ? `No food found for "${searchTerm}"` : 'No food found'
          }
          linkRoute="/homepage"
          linkText="Show all food"
        />
      ) : (
        <>
          <Thumbnails foods={foods.data.items} />
          <Pagination {...foods.data} />
        </>
      )}
    </div>
  );
}
