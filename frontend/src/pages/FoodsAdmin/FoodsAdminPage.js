import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Search from '../../components/Search/Search';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { deleteById, getMine } from '../../services/foodService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';
import classes from './foodsAdminPage.module.css';

export default function FoodsAdminPage() {
  const { user } = useAuth();
  const { searchTerm } = useParams();
  const {
    data: foods,
    error,
    retry,
    setData,
  } = useLoad(useCallback(() => getMine(searchTerm), [searchTerm]));

  const deleteFood = async food => {
    if (!window.confirm(`Delete "${food.name}"?`)) return;

    try {
      await deleteById(food.id);
      toast.success(`"${food.name}" has been removed`);
      setData(old => old.filter(({ id }) => id !== food.id));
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
      <Link to="/admin/addFood" className={classes.add}>
        Donate Food +
      </Link>

      {!foods ? (
        <Loading error={error} onRetry={retry} />
      ) : foods.length === 0 ? (
        <NotFound
          message={
            searchTerm ? 'No food found' : 'You have not listed any food yet'
          }
          linkRoute={searchTerm ? '/admin/foods' : '/admin/addFood'}
          linkText={searchTerm ? 'Show All' : 'Donate Food'}
        />
      ) : (
        <ul className={classes.list}>
          {foods.map(food => (
            <li key={food.id}>
              <img src={food.imageUrl} alt="" />
              <Link to={`/food/${food.id}`} className={classes.name}>
                {food.name}
              </Link>
              <Link
                to={`/admin/editFood/${food.id}`}
                className={classes.action}
                aria-label={`Edit ${food.name}`}
              >
                Edit
              </Link>
              <button
                className={`${classes.action} ${classes.delete}`}
                onClick={() => deleteFood(food)}
                aria-label={`Delete ${food.name}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
