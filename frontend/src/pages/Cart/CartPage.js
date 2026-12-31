import { Link } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Icon from '../../components/Icon/Icon';
import NotFound from '../../components/NotFound/NotFound';
import Price from '../../components/Price/Price';
import Title from '../../components/Title/Title';
import { maxQuantity, useCart } from '../../hooks/useCart';
import page from '../../styles/page.module.css';
import classes from './cartPage.module.css';

const quantitiesFor = food =>
  Array.from({ length: maxQuantity(food) }, (_, index) => index + 1);

export default function CartPage() {
  const { cart, removeFromCart, changeQuantity } = useCart();

  if (cart.items.length === 0) {
    return (
      <NotFound
        message="Your cart is empty"
        icon="cart"
        linkRoute="/homepage"
        linkText="Find food"
      />
    );
  }

  return (
    <div className={page.page}>
      <Title title="Cart" back={{ to: '/homepage', name: 'All food' }} />
      <div className={page.split}>
        <ul className={classes.list}>
          {cart.items.map(item => (
            <li key={item.food.id} className={`${page.card} ${classes.item}`}>
              <img src={item.food.imageUrl} alt="" />
              <div className={classes.details}>
                <Link to={`/food/${item.food.id}`} className={classes.name}>
                  {item.food.name}
                </Link>
                <div className={classes.amount}>
                  <select
                    aria-label={`Quantity of ${item.food.name}`}
                    value={item.quantity}
                    onChange={event =>
                      changeQuantity(item, Number(event.target.value))
                    }
                  >
                    {quantitiesFor(item.food).map(quantity => (
                      <option key={quantity}>{quantity}</option>
                    ))}
                  </select>
                  <Price price={item.price} />
                </div>
              </div>
              <button
                className={classes.remove}
                aria-label={`Remove ${item.food.name}`}
                onClick={() => removeFromCart(item.food.id)}
              >
                <Icon name="delete" size="md" />
              </button>
            </li>
          ))}
        </ul>

        <div className={`${page.card} ${page.sticky} ${classes.summary}`}>
          <Title title="Summary" as="h2" />
          <p>
            <span>Items</span>
            <span className="numbers">{cart.totalCount}</span>
          </p>
          <p className={classes.total}>
            <span>Total</span>
            <Price price={cart.totalPrice} />
          </p>
          <Button to="/checkout" text="Proceed to checkout" />
        </div>
      </div>
    </div>
  );
}
