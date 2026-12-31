import { useCallback } from 'react';
import DateTime from '../../components/DateTime/DateTime';
import Fact, { Facts } from '../../components/Fact/Fact';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import OrderStatus from '../../components/OrderStatus/OrderStatus';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Title from '../../components/Title/Title';
import { useLoad } from '../../hooks/useLoad';
import { getReceived } from '../../services/orderService';
import page from '../../styles/page.module.css';
import classes from './requestsPage.module.css';

/** Shows donors who ordered their food, so they can arrange the pickup. */
export default function RequestsPage() {
  const pageNumber = usePage();
  const { data, error, retry } = useLoad(
    useCallback(() => getReceived(pageNumber), [pageNumber])
  );

  if (!data) return <Loading error={error} onRetry={retry} />;
  if (data.items.length === 0) {
    return (
      <NotFound
        message="Nobody has ordered your food yet"
        icon="requests"
        linkRoute="/admin/foods"
        linkText="Show my food"
      />
    );
  }

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title
        title="Food requests"
        back={{ to: '/dashboard', name: 'Dashboard' }}
      />
      <ul className={classes.list}>
        {data.items.map(request => (
          <li key={request.id} className={page.card}>
            <h2 className={classes.foods}>
              {request.foods
                .map(({ name, quantity }) => `${name} × ${quantity}`)
                .join(', ')}
            </h2>
            <Facts>
              <Fact name="From">{request.name}</Fact>
              {request.email && (
                <Fact name="Email">
                  <a className={page.link} href={`mailto:${request.email}`}>
                    {request.email}
                  </a>
                </Fact>
              )}
              <Fact name="Address">{request.address}</Fact>
              <Fact name="Date">
                <DateTime date={request.createdAt} />
              </Fact>
              <Fact name="Status">
                <OrderStatus status={request.status} />
              </Fact>
            </Facts>
          </li>
        ))}
      </ul>
      <Pagination {...data} />
    </div>
  );
}
