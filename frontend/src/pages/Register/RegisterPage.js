import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Title from '../../components/Title/Title';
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
    <div className={`${page.page} ${page.narrow}`}>
      <div className={page.card}>
        <Title title="Register" />
        <form
          className={page.form}
          onSubmit={handleSubmit(createAccount)}
          noValidate
        >
          <Input
            label="Name"
            icon="user"
            autoComplete="name"
            {...register('name', { required: true, minLength: 2 })}
            error={errors.name}
          />
          <Input
            type="email"
            label="Email"
            icon="email"
            autoComplete="email"
            {...register('email', { required: true, pattern: EMAIL })}
            error={errors.email}
          />
          <Input
            type="password"
            label="Password (8 or more characters)"
            icon="password"
            autoComplete="new-password"
            {...register('password', { required: true, minLength: 8 })}
            error={errors.password}
          />
          <Input
            type="password"
            label="Confirm Password"
            icon="password"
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
            icon="address"
            autoComplete="street-address"
            {...register('address', { required: true, minLength: 5 })}
            error={errors.address}
          />
          <Button
            type="submit"
            icon="register"
            text={isSubmitting ? 'Please wait...' : 'Register'}
            disabled={isSubmitting}
          />
          <p className={page.hint}>
            Already a user?{' '}
            <Link to={withReturnUrl('/login', returnUrl)}>Login here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
