import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import InputContainer from '../../components/InputContainer/InputContainer';
import Loading from '../../components/Loading/Loading';
import NotFound from '../../components/NotFound/NotFound';
import Title from '../../components/Title/Title';
import { useLoad } from '../../hooks/useLoad';
import { add, getById, update } from '../../services/foodService';
import { checkImage, uploadImage } from '../../services/uploadService';
import page from '../../styles/page.module.css';
import { errorMessage } from '../../utils/errorMessage';
import classes from './foodEdit.module.css';

export default function FoodEditPage() {
  const { foodId } = useParams();
  const {
    data: food,
    loading,
    error,
    notFound,
    retry,
  } = useLoad(
    useCallback(async () => (foodId ? getById(foodId) : null), [foodId]),
  );

  if (notFound) {
    return (
      <NotFound
        message="Food not found"
        linkRoute="/admin/foods"
        linkText="Show My Food"
        linkIcon="food"
      />
    );
  }
  if (loading || error) return <Loading error={error} onRetry={retry} />;
  return <FoodForm key={foodId ?? 'new'} food={food} />;
}

function FoodForm({ food }) {
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState(food?.imageUrl);
  const [isUploading, setIsUploading] = useState(false);
  const {
    handleSubmit,
    register,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm({
    defaultValues: food
      ? {
          name: food.name,
          price: food.price,
          quantity: food.quantity,
          portions: food.portions,
          tags: food.tags.join(', '),
          origins: food.origins.join(', '),
          cookTime: food.cookTime,
        }
      : { price: 0, portions: 1 },
  });

  const upload = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const problem = checkImage(file);
    if (problem) {
      toast.error(problem);
      event.target.value = '';
      return;
    }

    setIsUploading(true);
    try {
      setImageUrl(await uploadImage(file));
    } catch (error) {
      toast.error(errorMessage(error));
      event.target.value = '';
    } finally {
      setIsUploading(false);
    }
  };

  const submit = async values => {
    if (!imageUrl) {
      toast.warning('Please add a photo of the food');
      return;
    }

    try {
      if (food) {
        await update({
          ...values,
          // Orders lower this number too, so only send it when it was changed.
          portions: dirtyFields.portions ? values.portions : undefined,
          id: food.id,
          imageUrl,
        });
        toast.success(`"${values.name}" updated`);
      } else {
        await add({ ...values, imageUrl });
        toast.success(`Thank you! "${values.name}" is listed now`);
      }
      navigate('/admin/foods');
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <div className={`${page.page} ${page.narrow}`}>
      <div className={page.card}>
        <Title title={food ? 'Edit Food' : 'Donate Food'} />
        <form className={page.form} onSubmit={handleSubmit(submit)} noValidate>
          <InputContainer
            icon="photo"
            label="Photo (JPG, PNG or WebP, up to 5 MB)"
            htmlFor="food-photo"
          >
            <input
              id="food-photo"
              className={classes.file}
              type="file"
              onChange={upload}
              accept="image/jpeg,image/png,image/webp"
              disabled={isUploading}
            />
          </InputContainer>
          {isUploading && <p role="status">Uploading photo...</p>}
          {imageUrl && !isUploading && (
            <img src={imageUrl} alt="Food" className={classes.preview} />
          )}
          <Input
            label="Food Name"
            icon="food"
            {...register('name', { required: true, minLength: 3 })}
            error={errors.name}
          />
          <div className={classes.pair}>
            <Input
              type="number"
              min="0"
              step="0.01"
              label="Price in $ (0 = free)"
              icon="price"
              {...register('price', {
                required: true,
                min: { value: 0, message: 'Cannot be below 0' },
              })}
              error={errors.price}
            />
            <Input
              type="number"
              min="0"
              step="0.1"
              label="Quantity in kg"
              icon="weight"
              {...register('quantity', {
                min: { value: 0, message: 'Cannot be below 0' },
              })}
              error={errors.quantity}
            />
          </div>
          <Input
            type="number"
            min={food ? 0 : 1}
            max="1000"
            step="1"
            label="Portions (how many people can order)"
            icon="portions"
            {...register('portions', {
              required: true,
              min: {
                value: food ? 0 : 1,
                message: food ? 'Cannot be below 0' : 'At least 1',
              },
              max: { value: 1000, message: 'At most 1000' },
            })}
            error={errors.portions}
          />
          <Input
            label="City"
            icon="city"
            {...register('tags', { required: true })}
            error={errors.tags}
          />
          <Input
            label="Locality"
            icon="address"
            {...register('origins', { required: true })}
            error={errors.origins}
          />
          <Input
            label="Good for how many hours?"
            icon="time"
            placeholder="4-6"
            {...register('cookTime', { required: true })}
            error={errors.cookTime}
          />
          <p className={page.hint}>
            People who order this food can see your name and email.
          </p>
          <Button
            type="submit"
            icon={food ? 'save' : 'donate'}
            text={food ? 'Update' : 'Donate'}
            disabled={isSubmitting || isUploading}
          />
        </form>
      </div>
    </div>
  );
}
