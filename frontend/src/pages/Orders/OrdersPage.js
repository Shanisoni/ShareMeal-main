import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import DateTime from '../../components/DateTime/DateTime';
import Loading from '../../components/Loading/Loading';
import Icon from '../../components/Icon/Icon';
import NotFound from '../../components/NotFound/NotFound';
import OrderStatus from '../../components/OrderStatus/OrderStatus';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Price from '../../components/Price/Price';
import Title from '../../components/Title/Title';
import { ORDER_STATUS } from '../../constants/orderStatus';
import { useLoad } from '../../hooks/useLoad';
import { getAll, getAllStatus } from '../../services/orderService';
import page from '../../styles/page.module.css';
import classes from './ordersPage.module.css';

export default function OrdersPage() {
  const { filter } = useParams();
  const pageNumber = usePage();
  const { data: statuses } = useLoad(getAllStatus);
  const { data, error, retry } = useLoad(
    useCallback(() => getAll(filter, pageNumber), [filter, pageNumber]),
  );

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title="Orders" />

      {statuses && (
        <nav className={classes.filters} aria-label="Order status">
          <Link to="/orders" className={!filter ? classes.selected : ''}>
            <Icon name="orders" />
            All
          </Link>
          {statuses.map(status => (
            <Link
              key={status}
              to={`/orders/${status}`}
              className={status === filter ? classes.selected : ''}
            >
              <Icon name={ORDER_STATUS[status]?.icon ?? 'orders'} />
              {ORDER_STATUS[status]?.label ?? status}
            </Link>
          ))}
        </nav>
      )}

      {!data ? (
        <Loading error={error} onRetry={retry} />
      ) : data.items.length === 0 ? (
        <NotFound
          message="No orders here"
          icon="orders"
          linkRoute={filter ? '/orders' : '/homepage'}
          linkText={filter ? 'Show All Orders' : 'Find Food'}
          linkIcon={filter ? 'orders' : 'food'}
        />
      ) : (
        <ul className={classes.list}>
          {data.items.map(order => (
            <li key={order.id} className={page.card}>
              <div className={classes.row}>
                <span className={classes.date}>
                  <Icon name="date" /> <DateTime date={order.createdAt} />
                </span>
                <OrderStatus status={order.status} />
              </div>
              <p className={classes.names}>
                {order.items
                  .map(
                    item =>
                      `${item.food?.name ?? item.name ?? 'Food'} × ${
                        item.quantity
                      }`,
                  )
                  .join(', ')}
              </p>
              <div className={classes.row}>
                <Link to={`/track/${order.id}`} className={classes.show}>
                  Show Order <Icon name="continue" />
                </Link>
                <strong>
                  <Price price={order.totalPrice} />
                </strong>
              </div>
            </li>
          ))}
        </ul>
      )}
      {data && <Pagination {...data} />}
    </div>
  );
}
