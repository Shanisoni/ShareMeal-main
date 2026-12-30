import { FaHeart } from 'react-icons/fa';
import { FaLocationDot } from 'react-icons/fa6';
import { Link } from 'react-router-dom';
import { expiryText } from '../../utils/expiryText';
import { portionsText } from '../../utils/portionsText';
import Price from '../Price/Price';
import classes from './thumbnails.module.css';

export default function Thumbnails({ foods }) {
  return (
    <ul className={classes.list}>
      {foods.map(food => (
        <li key={food.id}>
          <Link to={`/food/${food.id}`} className={classes.card}>
            <img
              className={classes.image}
              src={food.imageUrl}
              alt=""
              loading="lazy"
            />
            {food.favorite && (
              <FaHeart className={classes.favorite} aria-label="Favorite" />
            )}
            <div className={classes.content}>
              <h2 className={classes.name}>{food.name}</h2>
              <p className={classes.place}>
                <FaLocationDot aria-hidden="true" />{' '}
                {[...food.origins, ...food.tags].join(', ')}
              </p>
              <p className={classes.expiry}>
                Best within {expiryText(food.cookTime)}
              </p>
              <p className={classes.price}>
                <Price price={food.price} />
                <small>{portionsText(food.portions)}</small>
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
