import { Link } from 'react-router-dom';
import { expiryText } from '../../utils/expiryText';
import { portionsText } from '../../utils/portionsText';
import Icon from '../Icon/Icon';
import Price from '../Price/Price';
import classes from './thumbnails.module.css';

const FEW = 3;

export default function Thumbnails({ foods }) {
  return (
    <ul className={classes.list}>
      {foods.map(food => (
        <li key={food.id}>
          <Link to={`/food/${food.id}`} className={classes.card}>
            <div className={classes.image}>
              <img src={food.imageUrl} alt="" loading="lazy" />
            </div>
            <div className={classes.content}>
              <div className={classes.row}>
                <h2>{food.name}</h2>
                <span className={classes.price}>
                  <Price price={food.price} />
                </span>
              </div>
              <p className={classes.place}>
                <Icon name="address" />
                {[...food.origins, ...food.tags].join(', ')}
              </p>
              <div className={`${classes.row} ${classes.details}`}>
                <span>Best within {expiryText(food.cookTime)}</span>
                <span className={food.portions <= FEW ? classes.few : ''}>
                  {portionsText(food.portions)}
                </span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
