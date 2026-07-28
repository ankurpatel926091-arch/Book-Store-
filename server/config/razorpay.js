const Razorpay = require('razorpay');

/**
 * Razorpay SDK Instance
 * Initialized with KEY_ID and KEY_SECRET from environment variables.
 * Uses test credentials (rzp_test_*) in development.
 */
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

module.exports = razorpay;
