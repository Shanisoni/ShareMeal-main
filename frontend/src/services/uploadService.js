import axios from 'axios';
import { FriendlyError } from '../utils/errorMessage';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIDE = 1600;

/** Returns what is wrong with the file, or null when it can be uploaded. */
export const checkImage = file =>
  IMAGE_TYPES.includes(file.type) ? null : 'Use a JPG, PNG or WebP photo';

/**
 * Makes a photo from a phone small enough to upload. It also removes hidden
 * details such as the place where the photo was taken.
 */
const shrink = async file => {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  // Pictures without a background get a white one.
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const small = await new Promise(resolve =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85)
  );
  if (!small) throw new Error('The browser could not save the photo');
  return small;
};

export const uploadImage = async file => {
  const small = await shrink(file).catch(() => {
    throw new FriendlyError(
      'This photo could not be opened, please try another one'
    );
  });
  const formData = new FormData();
  formData.append('image', small, 'photo.jpg');
  return (await axios.post('/api/upload', formData)).data.imageUrl;
};
