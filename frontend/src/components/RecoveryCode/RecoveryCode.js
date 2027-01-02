import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import Button from '../Button/Button';
import Input from '../Input/Input';
import Title from '../Title/Title';

export default function RecoveryCode() {
  const { user, makeRecoveryCode } = useAuth();
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting },
  } = useForm();

  return (
    <div className={page.card}>
      <Title title="Recovery code" as="h2" />
      <form
        className={page.form}
        onSubmit={handleSubmit(({ password }) => makeRecoveryCode(password))}
        noValidate
      >
        <p className={page.hint}>
          {user.hasRecoveryCode
            ? 'It gets you back in when you forget your password. A new code replaces the old one.'
            : 'You have no code yet. Without one, you cannot get back in when you forget your password.'}
        </p>
        <Input
          type="password"
          label="Your password"
          autoComplete="current-password"
          {...register('password', { required: true })}
          error={errors.password}
        />
        <Button type="submit" text="Make a new code" disabled={isSubmitting} />
      </form>
    </div>
  );
}
