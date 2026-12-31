import { useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BackLink from '../../components/BackLink/BackLink';
import Button from '../../components/Button/Button';
import Fact, { Facts } from '../../components/Fact/Fact';
import Icon from '../../components/Icon/Icon';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Price from '../../components/Price/Price';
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
        linkText="Show all food"
      />
    );
  }
  if (!food) return <Loading error={error} onRetry={retry} />;

  const handleAddToCart = () => {
    addToCart(food);
    navigate('/cart');
  };

  return (
    <div className={page.page}>
      <BackLink to="/homepage" name="All food" />
      <div className={`${page.columns} ${classes.layout}`}>
        <img className={classes.image} src={food.imageUrl} alt={food.name} />

        <div className={`${page.card} ${classes.details}`}>
          <div>
            <h1>{food.name}</h1>
            <p className={classes.place}>
              <Icon name="address" />
              {[...food.origins, ...food.tags].join(', ')}
            </p>
          </div>
          <p className={classes.price}>
            <Price price={food.price} />
          </p>
          <Facts>
            <Fact name="Best within">{expiryText(food.cookTime)}</Fact>
            {food.quantity > 0 && (
              <Fact name="Quantity">{food.quantity} kg</Fact>
            )}
            <Fact name="Available">{portionsText(food.portions)}</Fact>
          </Facts>
          <Button
            icon={food.portions > 0 ? 'cart' : undefined}
            text={food.portions > 0 ? 'Add to cart' : 'All gone'}
            onClick={handleAddToCart}
            disabled={food.portions === 0}
          />
        </div>
      </div>
    </div>
  );
}
