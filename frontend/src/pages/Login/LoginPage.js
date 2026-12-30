import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Title from '../../components/Title/Title';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import { safeReturnUrl, withReturnUrl } from '../../utils/returnUrl';
import loginImage from './svg.png';
import classes from './login.module.css';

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
    <div className={`${page.page} ${classes.layout}`}>
      <img src={loginImage} alt="" className={classes.image} />
      <div className={page.card}>
        <Title title="Sign in" />
        <form
          className={page.form}
          onSubmit={handleSubmit(({ email, password }) =>
            login(email, password),
          )}
          noValidate
        >
          <Input
            type="email"
            label="Email"
            icon="email"
            autoComplete="email"
            {...register('email', { required: true })}
            error={errors.email}
          />
          <Input
            type="password"
            label="Password"
            icon="password"
            autoComplete="current-password"
            {...register('password', { required: true })}
            error={errors.password}
          />
          <Button
            type="submit"
            icon="login"
            text={isSubmitting ? 'Please wait...' : 'Sign in'}
            disabled={isSubmitting}
          />
          <p className={page.hint}>
            Don't have an account?{' '}
            <Link to={withReturnUrl('/register', returnUrl)}>Sign up</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
