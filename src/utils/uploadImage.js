import axios from 'axios';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];

/**
 * Uploads an image File to ImgBB and returns the hosted URL.
 */
export async function uploadImageToImgBB(file) {
  if (!file) {
    throw new Error('No image file selected');
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Only JPG, PNG, or WEBP images are supported');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Image file must be smaller than 5MB');
  }

  const apiKey = import.meta.env.VITE_IMGBB_API_KEY;
  if (!apiKey) {
    throw new Error('ImgBB API key is not configured (VITE_IMGBB_API_KEY)');
  }

  const formData = new FormData();
  formData.append('image', file);

  const response = await axios.post(
    `https://api.imgbb.com/1/upload?key=${apiKey}`,
    formData,
    {
      headers: { 'Content-Type': 'multipart/form-data' },
    }
  );

  if (!response.data?.success || !response.data?.data?.display_url) {
    throw new Error('Image upload failed');
  }

  return response.data.data.display_url;
}
