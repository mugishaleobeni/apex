// Cloudinary Upload Utility for Apex Financial Wealth
// Supports Cloudinary Direct Upload with fallback to Local Data URI for offline/demo reliability

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'apex-wealth-cloud';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'apex_receipts_preset';

/**
 * Uploads an image file to Cloudinary
 * @param {File} file - The file object from file input
 * @param {string} folder - Optional folder tag
 * @returns {Promise<string>} The secure URL of uploaded asset
 */
export async function uploadToCloudinary(file, folder = 'apex_deposits') {
  if (!file) return null;

  // Try real Cloudinary endpoint if valid preset is provided
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      const data = await response.json();
      return data.secure_url;
    }
  } catch (err) {
    console.warn('Cloudinary upload network error, using local fallback:', err);
  }

  // Graceful local fallback (Data URL) for testing/sandboxed environments
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
