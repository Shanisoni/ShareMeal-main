import { useForm } from 'react-hook-form';
import Button from '../../components/Button/Button';
import ChangePassword from '../../components/ChangePassword/ChangePassword';
import Input from '../../components/Input/Input';
import RecoveryCode from '../../components/RecoveryCode/RecoveryCode';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { name: user.name, address: user.address } });

  return (
    <div className={`${page.page} ${page.stack}`}>
      <Title title="Profile" back={{ to: '/dashboard', name: 'Dashboard' }} />
      <div className={page.columns}>
        <div className={page.stack}>
          <div className={page.card}>
            <Title title="Your details" as="h2" />
            <form
              className={page.form}
              onSubmit={handleSubmit(updateProfile)}
              noValidate
            >
              <Input
                label="Name"
                autoComplete="name"
                {...register('name', { required: true, minLength: 2 })}
                error={errors.name}
              />
              <Input
                label="Address"
                autoComplete="street-address"
                {...register('address', { required: true, minLength: 5 })}
                error={errors.address}
              />
              <Button
                type="submit"
                text="Save changes"
                disabled={isSubmitting}
              />
            </form>
          </div>
          <RecoveryCode />
        </div>
        <ChangePassword />
      </div>
    </div>
  );
}
