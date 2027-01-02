import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AccountCard from '../../components/AccountCard/AccountCard';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import { safeReturnUrl, withReturnUrl } from '../../utils/returnUrl';

export default function LoginPage() {
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm();
  const navigate = useNavigate();
  const { user, login } = useAuth();
  const [params] = useSearchParams();
  const returnUrl = params.get('returnUrl');

  useEffect(() => {
    if (user) navigate(safeReturnUrl(returnUrl), { replace: true });
  }, [navigate, returnUrl, user]);

  return (
    <AccountCard
      title="Welcome back"
      text="Log in to see your orders and your food."
      below={
        <>
          Don't have an account?{' '}
          <Link to={withReturnUrl('/register', returnUrl)}>Sign up</Link>
        </>
      }
    >
      <form
        className={page.form}
        onSubmit={handleSubmit(({ email, password }) => login(email, password))}
        noValidate
      >
        <Input
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          {...register('email', { required: true })}
          error={errors.email}
        />
        <Input
          type="password"
          label="Password"
          autoComplete="current-password"
          {...register('password', { required: true })}
          error={errors.password}
        />
        <Link className={page.link} to={withReturnUrl('/forgot', returnUrl)}>
          Forgot your password?
        </Link>
        <Button
          type="submit"
          text={isSubmitting ? 'Please wait...' : 'Log in'}
          disabled={isSubmitting}
        />
      </form>
    </AccountCard>
  );
}
