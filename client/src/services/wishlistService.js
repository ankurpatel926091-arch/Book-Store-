import api from './api';

const wishlistService = {
  getWishlist: async () => {
    const response = await api.get('/wishlist');
    return response.data;
  },

  toggleWishlist: async (bookId) => {
    const response = await api.post('/wishlist/toggle', { bookId });
    return response.data;
  },
};

export default wishlistService;
