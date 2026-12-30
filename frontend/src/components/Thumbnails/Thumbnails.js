import { Link } from 'react-router-dom';
import { expiryText } from '../../utils/expiryText';
import { portionsText } from '../../utils/portionsText';
import Badge from '../Badge/Badge';
import Icon from '../Icon/Icon';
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
              <span className={classes.favorite}>
                <Icon name="favorite" size="md" filled label="Favorite" />
              </span>
            )}
            <div className={classes.content}>
              <h2 className={classes.name}>{food.name}</h2>
              <p className={classes.place}>
                <Icon name="address" />
                {[...food.origins, ...food.tags].join(', ')}
              </p>
              <Badge icon="time" tone="warning">
                Best within {expiryText(food.cookTime)}
              </Badge>
              <p className={classes.price}>
                <Price price={food.price} />
                <small>
                  <Icon name="portions" /> {portionsText(food.portions)}
                </small>
              </p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
