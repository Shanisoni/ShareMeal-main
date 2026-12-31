import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Map from '../../components/Map/Map';
import OrderItemsList from '../../components/OrderItemsList/OrderItemsList';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { createOrder } from '../../services/orderService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';

export default function CheckoutPage() {
  const { cart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [location, setLocation] = useState();
  const {
    register,
    formState: { errors, isSubmitting },
    handleSubmit,
  } = useForm({ defaultValues: { name: user.name, address: user.address } });

  if (cart.items.length === 0) return <Navigate to="/cart" replace />;

  const submit = async ({ name, address }) => {
    if (!location) {
      toast.warning('Tap the map to show where you are');
      return;
    }

    try {
      await createOrder({
        name,
        address,
        addressLatLng: { lat: location.lat, lng: location.lng },
        items: cart.items.map(({ food, quantity }) => ({
          food: food.id,
          quantity,
        })),
      });
      navigate('/payment');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <form
      onSubmit={handleSubmit(submit)}
      className={`${page.page} ${page.stack}`}
      noValidate
    >
      <Title title="Checkout" back={{ to: '/cart', name: 'Cart' }} />
      <div className={page.split}>
        <div className={page.stack}>
          <div className={`${page.card} ${page.form}`}>
            <Input
              label="Full name"
              autoComplete="name"
              {...register('name', { required: true })}
              error={errors.name}
            />
            <Input
              label="Address"
              autoComplete="street-address"
              {...register('address', { required: true, minLength: 5 })}
              error={errors.address}
            />
          </div>
          <div className={page.card}>
            <Title title="Your location" as="h2" />
            <Map location={location} onChange={setLocation} />
          </div>
        </div>
        <div className={`${page.card} ${page.sticky} ${page.form}`}>
          <OrderItemsList order={cart} />
          <Button
            type="submit"
            text={isSubmitting ? 'Please wait...' : 'Continue'}
            disabled={isSubmitting}
          />
          <p className={page.hint}>
            We give your name, address and email to the donor, so you two can
            plan the pickup.
          </p>
        </div>
      </div>
    </form>
  );
}
