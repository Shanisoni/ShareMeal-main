import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Fact, { Facts } from '../../components/Fact/Fact';
import Loading from '../../components/Loading/Loading';
import Map from '../../components/Map/Map';
import NotFound from '../../components/NotFound/NotFound';
import OrderItemsList from '../../components/OrderItemsList/OrderItemsList';
import PaypalButtons from '../../components/PaypalButtons/PaypalButtons';
import Title from '../../components/Title/Title';
import { useCart } from '../../hooks/useCart';
import { useLoad } from '../../hooks/useLoad';
import {
  confirmFreeOrder,
  getNewOrderForCurrentUser,
  getPaymentConfig,
} from '../../services/orderService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';

const loadPayment = async () => {
  const [order, config] = await Promise.all([
    getNewOrderForCurrentUser(),
    getPaymentConfig(),
  ]);
  return { order, config };
};

export default function PaymentPage() {
  const { data, error, notFound, retry } = useLoad(loadPayment);

  if (notFound) {
    return (
      <NotFound
        message="There is no order to finish"
        linkRoute="/cart"
        icon="orders"
        linkText="Go To Cart"
        linkIcon="cart"
      />
    );
  }
  if (!data) return <Loading error={error} onRetry={retry} />;
  const { order, config } = data;

  return (
    <div className={`${page.page} ${page.stack}`}>
      <Title title="Your Order" />
      <div className={page.columns}>
        <div className={page.card}>
          <Facts>
            <Fact icon="user" name="Name">
              {order.name}
            </Fact>
            <Fact icon="address" name="Address">
              {order.address}
            </Fact>
          </Facts>
          <OrderItemsList order={order} />
        </div>
        <div className={page.card}>
          <Title title="Your Location" as="h2" />
          <Map readonly location={order.addressLatLng} />
        </div>
      </div>
      <div className={`${page.card} ${page.form}`}>
        {order.totalPrice === 0 ? (
          <ConfirmFreeOrder />
        ) : config.paypalClientId ? (
          <PaypalButtons
            clientId={config.paypalClientId}
            currency={config.currency}
          />
        ) : (
          <p className={page.hint}>
            Online payment is not available yet. Free food can be ordered now.
          </p>
        )}
      </div>
    </div>
  );
}

function ConfirmFreeOrder() {
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const [isSaving, setIsSaving] = useState(false);

  const confirm = async () => {
    setIsSaving(true);
    try {
      const { id } = await confirmFreeOrder();
      clearCart();
      toast.success('Order confirmed');
      navigate(`/track/${id}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setIsSaving(false);
    }
  };

  return (
    <>
      <p className={page.hint}>This food is free, nothing to pay.</p>
      <Button
        icon="success"
        text="Confirm Order"
        onClick={confirm}
        disabled={isSaving}
      />
    </>
  );
}
