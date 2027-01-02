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

export default function ForgotPage() {
  const { user, recover } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const returnUrl = params.get('returnUrl');
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm();

  useEffect(() => {
    if (user) navigate(safeReturnUrl(returnUrl), { replace: true });
  }, [user, navigate, returnUrl]);

  return (
    <AccountCard
      title="Forgot your password?"
      text="Use the recovery code you saved after sign up or made in your profile."
      below={
        <Link to={withReturnUrl('/login', returnUrl)}>Back to log in</Link>
      }
    >
      <form className={page.form} onSubmit={handleSubmit(recover)} noValidate>
        <Input
          type="email"
          label="Email"
          autoComplete="username"
          {...register('email', { required: true, pattern: EMAIL })}
          error={errors.email}
        />
        <Input
          label="Recovery code"
          placeholder="XXXXX-XXXXX-XXXXX-XXXXX"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          {...register('code', { required: true })}
          error={errors.code}
        />
        <Input
          type="password"
          label="New password (10 or more characters)"
          autoComplete="new-password"
          {...register('password', { required: true, minLength: 10 })}
          error={errors.password}
        />
        <Button
          type="submit"
          text={isSubmitting ? 'Please wait...' : 'Save new password'}
          disabled={isSubmitting}
        />
      </form>
    </AccountCard>
  );
}
