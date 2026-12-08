/**
 * Cloudinary Free-Tier Image Upload Service with automatic responsive optimization
 * and a compressed local Data URL fallback when Cloudinary env vars are not yet configured.
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim();
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim();

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

/**
 * Optimizes Cloudinary URLs with f_auto,q_auto and width constraints; returns non-Cloudinary URLs as-is.
 */
export function getOptimizedImageUrl(url, width = 900) {
  if (!url) return '';
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_limit/`);
  }
  return url;
}

/**
 * Compresses an image file in-browser using canvas for local demo fallback or pre-upload validation.
 */
function compressImageToDataUrl(file, maxDimension = 1000, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image File to Cloudinary (unsigned upload preset),
 * or compresses to a local Data URL when Cloudinary credentials aren't configured.
 */
export async function uploadImage(file, folder = 'weekend-club') {
  if (!file) throw new Error('No file provided');
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WEBP).');
  }

  if (!isCloudinaryConfigured) {
    // Local fallback so photo upload works immediately in Demo/Preview mode
    const dataUrl = await compressImageToDataUrl(file, 960, 0.78);
    return {
      url: dataUrl,
      provider: 'local-compressed',
    };
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed: ${errText}`);
  }

  const data = await response.json();
  return {
    url: data.secure_url,
    publicId: data.public_id,
    provider: 'cloudinary',
  };
}

