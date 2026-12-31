import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import DateTime from '../../components/DateTime/DateTime';
import Fact, { Facts } from '../../components/Fact/Fact';
import Loading from '../../components/Loading/Loading';
import Map from '../../components/Map/Map';
import NotFound from '../../components/NotFound/NotFound';
import OrderItemsList from '../../components/OrderItemsList/OrderItemsList';
import OrderStatus from '../../components/OrderStatus/OrderStatus';
import Title from '../../components/Title/Title';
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
        linkText="Show my orders"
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
      <Title title="Order details" back={{ to: '/orders', name: 'Orders' }} />
      <div className={page.columns}>
        <div className={`${page.card} ${page.form}`}>
          <Facts>
            <Fact name="Order">{order.id}</Fact>
            <Fact name="Date">
              <DateTime date={order.createdAt} />
            </Fact>
            <Fact name="Name">{order.name}</Fact>
            <Fact name="Address">{order.address}</Fact>
            <Fact name="Status">
              <OrderStatus status={order.status} />
            </Fact>
            {donors.map(donor => (
              <Fact key={donor.email} name="Donor">
                {donor.name},{' '}
                <a className={page.link} href={`mailto:${donor.email}`}>
                  {donor.email}
                </a>
              </Fact>
            ))}
            {order.paymentId && <Fact name="Payment">{order.paymentId}</Fact>}
          </Facts>
          <OrderItemsList order={order} />
        </div>
        <div className={page.card}>
          <Title title="Your location" as="h2" />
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
