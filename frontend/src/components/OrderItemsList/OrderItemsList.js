import { Link } from 'react-router-dom';
import Price from '../Price/Price';
import classes from './orderItemsList.module.css';

export default function OrderItemsList({ order }) {
  return (
    <section>
      <h2 className={classes.heading}>Order items</h2>
      <ul className={classes.list}>
        {order.items.map((item, index) => {
          // The food can be deleted later, the order keeps its own copy.
          const name = item.food?.name ?? item.name ?? 'Food';
          const imageUrl = item.food?.imageUrl ?? item.imageUrl;
          return (
            <li key={item.food?.id ?? index} className={classes.item}>
              {imageUrl && <img src={imageUrl} alt="" />}
              <span className={classes.name}>
                {item.food ? (
                  <Link to={`/food/${item.food.id}`}>{name}</Link>
                ) : (
                  name
                )}
                <small>
                  {item.quantity} × <Price price={item.price / item.quantity} />
                </small>
              </span>
              <strong>
                <Price price={item.price} />
              </strong>
            </li>
          );
        })}
      </ul>
      <p className={classes.total}>
        <span>Total</span>
        <strong>
          <Price price={order.totalPrice} />
        </strong>
      </p>
    </section>
  );
}
