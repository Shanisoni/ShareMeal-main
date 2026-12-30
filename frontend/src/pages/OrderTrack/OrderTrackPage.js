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
        linkText="Show My Orders"
        linkIcon="orders"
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
        all.findIndex(other => other?.email === donor.email) === index,
    );

  return (
    <div className={`${page.page} ${page.stack}`}>
      <Title title="Order Details" />
      <div className={page.columns}>
        <div className={page.card}>
          <Facts>
            <Fact icon="number" name="Order">
              {order.id}
            </Fact>
            <Fact icon="date" name="Date">
              <DateTime date={order.createdAt} />
            </Fact>
            <Fact icon="user" name="Name">
              {order.name}
            </Fact>
            <Fact icon="address" name="Address">
              {order.address}
            </Fact>
            <Fact icon="orders" name="Status">
              <OrderStatus status={order.status} />
            </Fact>
            {donors.map(donor => (
              <Fact key={donor.email} icon="donor" name="Donor">
                {donor.name},{' '}
                <a className={page.link} href={`mailto:${donor.email}`}>
                  {donor.email}
                </a>
              </Fact>
            ))}
            {order.paymentId && (
              <Fact icon="payment" name="Payment">
                {order.paymentId}
              </Fact>
            )}
          </Facts>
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
