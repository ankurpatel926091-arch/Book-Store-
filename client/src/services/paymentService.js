import api from './api';

const paymentService = {
  /**
   * Creates a Razorpay order on the backend.
   * Returns { orderId, amount, currency, key }
   */
  createRazorpayOrder: async (amount, currency = 'INR') => {
    const response = await api.post('/payments/razorpay/create-order', {
      amount,
      currency,
      receipt: `receipt_order_${Date.now()}`,
    });
    return response.data;
  },

  /**
   * Verifies the Razorpay payment signature on the backend,
   * creates the order in MongoDB, and returns the saved order.
   */
  verifyPayment: async (payload) => {
    const response = await api.post('/payments/razorpay/verify', payload);
    return response.data;
  },
};

export default paymentService;
