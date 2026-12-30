import axios from 'axios';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024;

/** Returns what is wrong with the file, or null when it can be uploaded. */
export const checkImage = file => {
  if (!IMAGE_TYPES.includes(file.type)) return 'Use a JPG, PNG or WebP photo';
  if (file.size > MAX_SIZE) return 'The photo must be smaller than 5 MB';
  return null;
};

export const uploadImage = async file => {
  const formData = new FormData();
  formData.append('image', file, file.name);
  return (await axios.post('/api/upload', formData)).data.imageUrl;
};
