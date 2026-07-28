import api from './api';

const reviewService = {
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },

  getBookReviews: async (bookId) => {
    const response = await api.get(`/reviews/book/${bookId}`);
    return response.data;
  },
};

export default reviewService;
