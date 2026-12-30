import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Fact, { Facts } from '../../components/Fact/Fact';
import Icon from '../../components/Icon/Icon';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Price from '../../components/Price/Price';
import StarRating from '../../components/StarRating/StarRating';
import Tags from '../../components/Tags/Tags';
import { useCart } from '../../hooks/useCart';
import { useLoad } from '../../hooks/useLoad';
import { getById } from '../../services/foodService';
import page from '../../styles/page.module.css';
import { expiryText } from '../../utils/expiryText';
import { portionsText } from '../../utils/portionsText';
import classes from './foodPage.module.css';

export default function FoodPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const {
    data: food,
    error,
    notFound,
    retry,
  } = useLoad(useCallback(() => getById(id), [id]));

  if (notFound) {
    return (
      <NotFound
        message="Food not found"
        linkRoute="/homepage"
        linkText="Show All Food"
        linkIcon="food"
      />
    );
  }
  if (!food) return <Loading error={error} onRetry={retry} />;

  const handleAddToCart = () => {
    addToCart(food);
    navigate('/cart');
  };

  return (
    <div className={`${page.page} ${page.columns}`}>
      <img className={classes.image} src={food.imageUrl} alt={food.name} />

      <div className={`${page.card} ${classes.details}`}>
        <div className={classes.header}>
          <h1>{food.name}</h1>
          {food.favorite && (
            <span className={classes.favorite}>
              <Icon name="favorite" size="lg" filled label="Favorite" />
            </span>
          )}
        </div>
        <StarRating stars={food.stars} />
        <p className={classes.place}>
          <Icon name="address" /> {food.origins.join(', ')}
        </p>
        <Tags tags={food.tags.map(tag => ({ name: tag }))} forFoodPage />
        <Facts>
          <Fact icon="time" name="Best within">
            {expiryText(food.cookTime)}
          </Fact>
          {food.quantity > 0 && (
            <Fact icon="weight" name="Quantity">
              {food.quantity} kg
            </Fact>
          )}
          <Fact icon="portions" name="Available">
            {portionsText(food.portions)}
          </Fact>
          <Fact icon="price" name="Price">
            <span className={classes.price}>
              <Price price={food.price} />
            </span>
          </Fact>
        </Facts>
        <Button
          icon={food.portions > 0 ? 'cart' : 'canceled'}
          text={food.portions > 0 ? 'Add To Cart' : 'All Gone'}
          onClick={handleAddToCart}
          disabled={food.portions === 0}
        />
      </div>
    </div>
  );
}
