import placeholderImage from '../images/placeholder.svg';
import { API_BASE_URL } from './api.js';

const localImages = import.meta.glob('../images/*.{png,jpg,jpeg,jfif,webp,avif,svg}', {
  eager: true,
  import: 'default',
});

function localImage(filename) {
  let imageName = String(filename || '').split(/[\\/]/).pop();
  try { imageName = decodeURIComponent(imageName); } catch { /* keep the original filename */ }
  const wanted = imageName.replace(/\.[^.]+$/, '').toLowerCase();
  const match = Object.entries(localImages).find(([path]) => {
    const imageName = path.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase();
    return imageName === wanted;
  });
  return match?.[1] || placeholderImage;
}

function resolveProductImage(image, name) {
  if (typeof image === 'string' && /^(https?:\/\/|data:|\/(?:assets|src)\/)/i.test(image)) return image;
  if (typeof image === 'string' && image.startsWith('/uploads/')) return `${API_BASE_URL.replace(/\/api\/?$/, '')}${image}`;
  const candidate = (image || name || '').split(/[\\/]/).pop().replace(/\.[^.]+$/, '');
  return localImage(candidate);
}

export { placeholderImage, localImage, resolveProductImage };
