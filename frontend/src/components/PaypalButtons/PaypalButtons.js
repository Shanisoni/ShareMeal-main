import { useState } from 'react';
import {
  PayPalButtons,
  PayPalScriptProvider,
  usePayPalScriptReducer,
} from '@paypal/react-paypal-js';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCart } from '../../hooks/useCart';
import {
  capturePaypalOrder,
  createPaypalOrder,
} from '../../services/orderService';
import { errorMessage } from '../../utils/errorMessage';
import Loading from '../Loading/Loading';

export default function PaypalButtons({ clientId, currency }) {
  return (
    <PayPalScriptProvider options={{ clientId, currency }}>
      <Buttons />
    </PayPalScriptProvider>
  );
}

/** The server creates and checks every payment; the browser only starts it. */
function Buttons() {
  const { clearCart } = useCart();
  const navigate = useNavigate();
  const [{ isPending, isRejected }] = usePayPalScriptReducer();
  const [isSaving, setIsSaving] = useState(false);

  const finish = orderId => {
    clearCart();
    toast.success('Payment successful');
    navigate(`/track/${orderId}`);
  };

  const createOrder = async () => {
    try {
      const { paypalOrderId, paidOrderId } = await createPaypalOrder();
      if (paidOrderId) finish(paidOrderId);
      return paypalOrderId;
    } catch (error) {
      toast.error(errorMessage(error));
      throw error;
    }
  };

  const onApprove = async ({ orderID }) => {
    setIsSaving(true);
    try {
      finish((await capturePaypalOrder(orderID)).id);
    } catch (error) {
      toast.error(errorMessage(error));
      setIsSaving(false);
    }
  };

  if (isRejected) {
    return (
      <p role="alert">
        PayPal could not load. Turn off your ad blocker and refresh the page.
      </p>
    );
  }

  return (
    <>
      {(isPending || isSaving) && <Loading />}
      {!isSaving && (
        <PayPalButtons createOrder={createOrder} onApprove={onApprove} />
      )}
    </>
  );
}
