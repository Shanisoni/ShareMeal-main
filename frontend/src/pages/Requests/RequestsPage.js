import { useCallback } from 'react';
import DateTime from '../../components/DateTime/DateTime';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Pagination, { usePage } from '../../components/Pagination/Pagination';
import Title from '../../components/Title/Title';
import { STATUS_LABELS } from '../../constants/orderStatus';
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
        linkRoute="/admin/foods"
        linkText="Show My Food"
      />
    );
  }

  return (
    <div className={`${page.page} ${page.medium}`}>
      <Title title="Food Requests" />
      <ul className={classes.list}>
        {data.items.map(request => (
          <li key={request.id} className={page.card}>
            <h2 className={classes.foods}>
              {request.foods
                .map(({ name, quantity }) => `${name} × ${quantity}`)
                .join(', ')}
            </h2>
            <dl className={page.facts}>
              <dt>From</dt>
              <dd>{request.name}</dd>
              {request.email && (
                <>
                  <dt>Email</dt>
                  <dd>
                    <a className={page.link} href={`mailto:${request.email}`}>
                      {request.email}
                    </a>
                  </dd>
                </>
              )}
              <dt>Address</dt>
              <dd>{request.address}</dd>
              <dt>Date</dt>
              <dd>
                <DateTime date={request.createdAt} />
              </dd>
              <dt>Status</dt>
              <dd>{STATUS_LABELS[request.status] ?? request.status}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <Pagination {...data} />
    </div>
  );
}
