import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AccountCard from '../../components/AccountCard/AccountCard';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import { EMAIL } from '../../constants/patterns';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import { safeReturnUrl, withReturnUrl } from '../../utils/returnUrl';

export default function RegisterPage() {
  const { user, register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnUrl = params.get('returnUrl');
  const {
    handleSubmit,
    register,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (user) navigate(safeReturnUrl(returnUrl), { replace: true });
  }, [user, navigate, returnUrl]);

  return (
    <AccountCard
      title="Join ShareMeal"
      text="It's free. We ask for your address to plan the pickup."
      below={
        <>
          Already have an account?{' '}
          <Link to={withReturnUrl('/login', returnUrl)}>Log in</Link>
        </>
      }
    >
      <form
        className={page.form}
        onSubmit={handleSubmit(createAccount)}
        noValidate
      >
        <Input
          label="Name"
          autoComplete="name"
          {...register('name', { required: true, minLength: 2 })}
          error={errors.name}
        />
        <Input
          type="email"
          label="Email"
          autoComplete="email"
          {...register('email', { required: true, pattern: EMAIL })}
          error={errors.email}
        />
        <Input
          type="password"
          label="Password (10 or more characters)"
          autoComplete="new-password"
          {...register('password', { required: true, minLength: 10 })}
          error={errors.password}
        />
        <Input
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          {...register('confirmPassword', {
            required: true,
            validate: value =>
              value === getValues('password') || 'Passwords do not match',
          })}
          error={errors.confirmPassword}
        />
        <Input
          label="Address"
          autoComplete="street-address"
          {...register('address', { required: true, minLength: 5 })}
          error={errors.address}
        />
        <Button
          type="submit"
          text={isSubmitting ? 'Please wait...' : 'Sign up'}
          disabled={isSubmitting}
        />
      </form>
    </AccountCard>
  );
}
