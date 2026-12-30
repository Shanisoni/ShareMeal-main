import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Title from '../../components/Title/Title';
import { EMAIL } from '../../constants/patterns';
import { useLoad } from '../../hooks/useLoad';
import { getById, updateUser } from '../../services/userService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';

export default function UserEditPage() {
  const { userId } = useParams();
  const {
    data: user,
    error,
    notFound,
    retry,
  } = useLoad(useCallback(() => getById(userId), [userId]));

  if (notFound) {
    return (
      <NotFound
        message="User not found"
        linkRoute="/admin/users"
        linkText="Show Users"
        linkIcon="users"
      />
    );
  }
  if (!user) return <Loading error={error} onRetry={retry} />;
  return <UserForm key={user.id} user={user} />;
}

function UserForm({ user }) {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user.name,
      email: user.email,
      address: user.address,
      isAdmin: user.isAdmin,
    },
  });

  const submit = async values => {
    try {
      await updateUser({ ...values, id: user.id });
      toast.success(`"${values.name}" updated`);
      navigate('/admin/users');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className={`${page.page} ${page.narrow}`}>
      <div className={page.card}>
        <Title title="Edit User" />
        <form className={page.form} onSubmit={handleSubmit(submit)} noValidate>
          <Input
            label="Name"
            icon="user"
            {...register('name', { required: true, minLength: 2 })}
            error={errors.name}
          />
          <Input
            type="email"
            label="Email"
            icon="email"
            {...register('email', { required: true, pattern: EMAIL })}
            error={errors.email}
          />
          <Input
            label="Address"
            icon="address"
            {...register('address', { required: true, minLength: 5 })}
            error={errors.address}
          />
          <Input
            label="Is Admin"
            icon="admin"
            type="checkbox"
            {...register('isAdmin')}
          />
          <Button
            type="submit"
            icon="save"
            text="Save"
            disabled={isSubmitting}
          />
        </form>
      </div>
    </div>
  );
}
