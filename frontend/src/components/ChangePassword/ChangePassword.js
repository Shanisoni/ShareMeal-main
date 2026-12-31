import { useForm } from 'react-hook-form';
import { useAuth } from '../../hooks/useAuth';
import page from '../../styles/page.module.css';
import Button from '../Button/Button';
import Input from '../Input/Input';
import Title from '../Title/Title';

export default function ChangePassword() {
  const { changePassword } = useAuth();
  const {
    handleSubmit,
    register,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm();

  return (
    <div className={page.card}>
      <Title title="Change password" as="h2" />
      <form
        className={page.form}
        onSubmit={handleSubmit(changePassword)}
        noValidate
      >
        <Input
          type="password"
          label="Current password"
          autoComplete="current-password"
          {...register('currentPassword', { required: true })}
          error={errors.currentPassword}
        />
        <Input
          type="password"
          label="New password (10 or more characters)"
          autoComplete="new-password"
          {...register('newPassword', { required: true, minLength: 10 })}
          error={errors.newPassword}
        />
        <Input
          type="password"
          label="Confirm password"
          autoComplete="new-password"
          {...register('confirmNewPassword', {
            required: true,
            validate: value =>
              value === getValues('newPassword') || 'Passwords do not match',
          })}
          error={errors.confirmNewPassword}
        />
        <Button type="submit" text="Change password" disabled={isSubmitting} />
      </form>
    </div>
  );
}
