import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import Chips from '../../components/Chips/Chips';
import DateTime from '../../components/DateTime/DateTime';
import Loading from '../../components/Loading/Loading';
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
    useCallback(() => getAll(filter, pageNumber), [filter, pageNumber])
  );

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title="Orders" back={{ to: '/dashboard', name: 'Dashboard' }} />
      {statuses && (
        <Chips
          label="Order status"
          items={[
            { to: '/orders', name: 'All' },
            ...statuses.map(status => ({
              to: `/orders/${status}`,
              name: ORDER_STATUS[status]?.label ?? status,
            })),
          ]}
        />
      )}

      {!data ? (
        <Loading error={error} onRetry={retry} />
      ) : data.items.length === 0 ? (
        <NotFound
          message="No orders here yet"
          icon="orders"
          linkRoute={filter ? '/orders' : '/homepage'}
          linkText={filter ? 'Show all orders' : 'Find food'}
        />
      ) : (
        <ul className={classes.list}>
          {data.items.map(order => (
            <li key={order.id} className={`${page.card} ${classes.order}`}>
              <div className={classes.row}>
                <Link to={`/track/${order.id}`} className={classes.names}>
                  {order.items
                    .map(
                      item =>
                        `${item.food?.name ?? item.name ?? 'Food'} × ${
                          item.quantity
                        }`
                    )
                    .join(', ')}
                </Link>
                <OrderStatus status={order.status} />
              </div>
              <div className={classes.row}>
                <span className={classes.date}>
                  <DateTime date={order.createdAt} />
                </span>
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
