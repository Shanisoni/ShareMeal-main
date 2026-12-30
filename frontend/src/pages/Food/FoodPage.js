import { useCallback } from 'react';
import { FaHeart } from 'react-icons/fa';
import { FaLocationDot } from 'react-icons/fa6';
import { useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/Button/Button';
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
            <FaHeart className={classes.favorite} aria-label="Favorite" />
          )}
        </div>
        <StarRating stars={food.stars} size={25} />
        <p className={classes.place}>
          <FaLocationDot aria-hidden="true" /> {food.origins.join(', ')}
        </p>
        <Tags tags={food.tags.map(tag => ({ name: tag }))} forFoodPage />
        <dl className={classes.facts}>
          <dt>Best within</dt>
          <dd>{expiryText(food.cookTime)}</dd>
          {food.quantity > 0 && (
            <>
              <dt>Quantity</dt>
              <dd>{food.quantity} kg</dd>
            </>
          )}
          <dt>Available</dt>
          <dd>{portionsText(food.portions)}</dd>
          <dt>Price</dt>
          <dd className={classes.price}>
            <Price price={food.price} />
          </dd>
        </dl>
        <Button
          text={food.portions > 0 ? 'Add To Cart' : 'All Gone'}
          onClick={handleAddToCart}
          disabled={food.portions === 0}
        />
      </div>
    </div>
  );
}
