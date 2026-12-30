import { useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Search from '../../components/Search/Search';
import Tags from '../../components/Tags/Tags';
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

export default function HomePage() {
  const { searchTerm, tag } = useParams();
  const pageNumber = usePage();
  const tags = useLoad(getAllTags);
  const foods = useLoad(
    useCallback(() => {
      if (tag) return getAllByTag(tag, pageNumber);
      return searchTerm ? search(searchTerm, pageNumber) : getAll(pageNumber);
    }, [searchTerm, tag, pageNumber]),
  );

  return (
    <div className={page.page}>
      <Title title="Available Food" />
      <Search />
      {tags.data && <Tags tags={tags.data} />}
      {!foods.data ? (
        <Loading error={foods.error} onRetry={foods.retry} />
      ) : foods.data.items.length === 0 ? (
        <NotFound
          message="No food found"
          linkRoute="/homepage"
          linkText="Show All Food"
          linkIcon="food"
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
