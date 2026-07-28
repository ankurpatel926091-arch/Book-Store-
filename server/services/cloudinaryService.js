const fs = require('fs');
const cloudinary = require('../config/cloudinary');

/**
 * Uploads a local file to Cloudinary
 * @param {string} filePath - Absolute path to local file
 * @param {string} folder - Folder name in Cloudinary
 * @returns {Promise<object>} upload result containing url and public_id
 */
const uploadToCloudinary = async (filePath, folder = 'bookstore') => {
  try {
    if (!filePath) return null;

    // Check if Cloudinary is not configured or uses default placeholders
    if (
      !process.env.CLOUDINARY_API_KEY ||
      process.env.CLOUDINARY_API_KEY === 'your_cloudinary_api_key'
    ) {
      console.warn('⚠️ Cloudinary is not configured. Skipping upload and returning a placeholder URL.');
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      
      // If it's a profile avatar, return null so frontend handles the dynamic name-based avatar
      if (folder === 'avatars') {
        return null;
      }

      let placeholderUrl = 'https://ui-avatars.com/api/?name=Placeholder&background=random';
      if (folder === 'books') {
        placeholderUrl = 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'; // generic book cover
      } else if (folder === 'categories') {
        placeholderUrl = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'; // generic category image
      }

      return {
        url: placeholderUrl,
        publicId: 'placeholder_id_' + Date.now(),
      };
    }

    const result = await cloudinary.uploader.upload(filePath, {
      folder: folder,
      resource_type: 'auto',
    });

    // Remove local file
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return {
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    // Make sure we delete local file even if upload fails
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    console.error('Cloudinary upload failure:', error);
    throw new Error(`Failed to upload image to Cloudinary: ${error.message}`);
  }
};

/**
 * Deletes an asset from Cloudinary
 * @param {string} publicId - Cloudinary asset public id
 */
const deleteFromCloudinary = async (publicId) => {
  try {
    if (!publicId) return;
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error('Cloudinary deletion failure:', error);
  }
};

module.exports = {
  uploadToCloudinary,
  deleteFromCloudinary,
};
