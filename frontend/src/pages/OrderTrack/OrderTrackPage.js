import { Fragment, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import DateTime from '../../components/DateTime/DateTime';
import Loading from '../../components/Loading/Loading';
import Map from '../../components/Map/Map';
import NotFound from '../../components/NotFound/NotFound';
import OrderItemsList from '../../components/OrderItemsList/OrderItemsList';
import Title from '../../components/Title/Title';
import { STATUS_LABELS } from '../../constants/orderStatus';
import { useLoad } from '../../hooks/useLoad';
import { trackOrderById } from '../../services/orderService';
import page from '../../styles/page.module.css';

export default function OrderTrackPage() {
  const { orderId } = useParams();
  const {
    data: order,
    error,
    notFound,
    retry,
  } = useLoad(useCallback(() => trackOrderById(orderId), [orderId]));

  if (notFound) {
    return (
      <NotFound
        message="Order not found"
        linkRoute="/orders"
        linkText="Show My Orders"
      />
    );
  }
  if (!order) return <Loading error={error} onRetry={retry} />;

  // One donor can have listed several of the foods.
  const donors = order.items
    .map(({ donor }) => donor)
    .filter(
      (donor, index, all) =>
        donor?.email &&
        all.findIndex(other => other?.email === donor.email) === index
    );

  return (
    <div className={`${page.page} ${page.stack}`}>
      <Title title="Order Details" />
      <div className={page.columns}>
        <div className={page.card}>
          <dl className={page.facts}>
            <dt>Order</dt>
            <dd>{order.id}</dd>
            <dt>Date</dt>
            <dd>
              <DateTime date={order.createdAt} />
            </dd>
            <dt>Name</dt>
            <dd>{order.name}</dd>
            <dt>Address</dt>
            <dd>{order.address}</dd>
            <dt>Status</dt>
            <dd>{STATUS_LABELS[order.status] ?? order.status}</dd>
            {donors.map(donor => (
              <Fragment key={donor.email}>
                <dt>Donor</dt>
                <dd>
                  {donor.name},{' '}
                  <a className={page.link} href={`mailto:${donor.email}`}>
                    {donor.email}
                  </a>
                </dd>
              </Fragment>
            ))}
            {order.paymentId && (
              <>
                <dt>Payment</dt>
                <dd>{order.paymentId}</dd>
              </>
            )}
          </dl>
          <OrderItemsList order={order} />
        </div>
        <div className={page.card}>
          <Title title="Your Location" as="h2" />
          <Map readonly location={order.addressLatLng} />
        </div>
      </div>
      {order.status === 'NEW' && (
        <p className={page.hint}>
          <Link to="/payment">Finish this order</Link>
        </p>
      )}
    </div>
  );
}
