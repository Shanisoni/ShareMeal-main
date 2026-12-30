import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import DateTime from '../../components/DateTime/DateTime';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Price from '../../components/Price/Price';
import Title from '../../components/Title/Title';
import { STATUS_LABELS } from '../../constants/orderStatus';
import { useLoad } from '../../hooks/useLoad';
import { getAll, getAllStatus } from '../../services/orderService';
import page from '../../styles/page.module.css';
import classes from './ordersPage.module.css';

const label = status => STATUS_LABELS[status] ?? status;

export default function OrdersPage() {
  const { filter } = useParams();
  const pageNumber = usePage();
  const { data: statuses } = useLoad(getAllStatus);
  const {
    data,
    error,
    retry,
  } = useLoad(
    useCallback(() => getAll(filter, pageNumber), [filter, pageNumber])
  );

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title="Orders" />

      {statuses && (
        <nav className={classes.filters} aria-label="Order status">
          <Link to="/orders" className={!filter ? classes.selected : ''}>
            All
          </Link>
          {statuses.map(status => (
            <Link
              key={status}
              to={`/orders/${status}`}
              className={status === filter ? classes.selected : ''}
            >
              {label(status)}
            </Link>
          ))}
        </nav>
      )}

      {!data ? (
        <Loading error={error} onRetry={retry} />
      ) : data.items.length === 0 ? (
        <NotFound
          message="No orders here"
          linkRoute={filter ? '/orders' : '/homepage'}
          linkText={filter ? 'Show All Orders' : 'Find Food'}
        />
      ) : (
        <ul className={classes.list}>
          {data.items.map(order => (
            <li key={order.id} className={page.card}>
              <div className={classes.row}>
                <DateTime date={order.createdAt} />
                <span className={classes.status}>{label(order.status)}</span>
              </div>
              <p className={classes.names}>
                {order.items
                  .map(
                    item =>
                      `${item.food?.name ?? item.name ?? 'Food'} × ${
                        item.quantity
                      }`
                  )
                  .join(', ')}
              </p>
              <div className={classes.row}>
                <Link to={`/track/${order.id}`} className={classes.show}>
                  Show Order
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
