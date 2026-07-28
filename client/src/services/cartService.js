import api from './api';

const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  syncCart: async (items) => {
    const response = await api.post('/cart/sync', { items });
    return response.data;
  },

  addToCart: async (bookId, quantity) => {
    const response = await api.post('/cart/add', { bookId, quantity });
    return response.data;
  },

  updateQuantity: async (bookId, quantity) => {
    const response = await api.put('/cart/update', { bookId, quantity });
    return response.data;
  },

  removeFromCart: async (bookId) => {
    const response = await api.delete(`/cart/remove/${bookId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete('/cart/clear');
    return response.data;
  },
};

export default cartService;
