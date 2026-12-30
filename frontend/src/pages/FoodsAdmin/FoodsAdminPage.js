import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Search from '../../components/Search/Search';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { deleteById, getMine } from '../../services/foodService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';
import { portionsText } from '../../utils/portionsText';
import classes from './foodsAdminPage.module.css';

export default function FoodsAdminPage() {
  const { user } = useAuth();
  const { searchTerm } = useParams();
  const pageNumber = usePage();
  const { data, error, retry } = useLoad(
    useCallback(
      () => getMine(searchTerm, pageNumber),
      [searchTerm, pageNumber],
    ),
  );

  const deleteFood = async food => {
    if (!window.confirm(`Delete "${food.name}"?`)) return;

    try {
      await deleteById(food.id);
      toast.success(`"${food.name}" has been removed`);
      // Loads the list again, so food from the next page moves up.
      retry();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title={user.isAdmin ? 'All Food' : 'My Food'} />
      <Search
        searchRoute="/admin/foods/"
        defaultRoute="/admin/foods"
        placeholder="Search food"
      />
      <div className={classes.add}>
        <Button to="/admin/addFood" text="Donate Food" icon="donate" />
      </div>

      {!data ? (
        <Loading error={error} onRetry={retry} />
      ) : data.items.length === 0 ? (
        <NotFound
          message={
            searchTerm ? 'No food found' : 'You have not listed any food yet'
          }
          linkRoute={searchTerm ? '/admin/foods' : '/admin/addFood'}
          linkText={searchTerm ? 'Show All' : 'Donate Food'}
          linkIcon={searchTerm ? 'food' : 'donate'}
          icon={searchTerm ? 'notFound' : 'food'}
        />
      ) : (
        <ul className={classes.list}>
          {data.items.map(food => (
            <li key={food.id}>
              <img src={food.imageUrl} alt="" />
              <div className={classes.name}>
                <Link to={`/food/${food.id}`}>{food.name}</Link>
                <small>
                  <Icon name="portions" /> {portionsText(food.portions)}
                </small>
              </div>
              <Link
                to={`/admin/editFood/${food.id}`}
                className={classes.action}
                aria-label={`Edit ${food.name}`}
              >
                <Icon name="edit" />
                Edit
              </Link>
              <button
                className={`${classes.action} ${classes.delete}`}
                onClick={() => deleteFood(food)}
                aria-label={`Delete ${food.name}`}
              >
                <Icon name="delete" />
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination {...data} />}
    </div>
  );
}
