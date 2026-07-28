const express = require('express');
const router = express.Router();
const { createRazorpayOrder, verifyRazorpayPayment } = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

// All payment routes require authentication
router.use(protect);

// POST /api/payments/razorpay/create-order
// Creates a Razorpay order session and returns orderId + key to frontend
router.post('/razorpay/create-order', createRazorpayOrder);

// POST /api/payments/razorpay/verify
// Verifies HMAC signature and saves the order to DB
router.post('/razorpay/verify', verifyRazorpayPayment);

module.exports = router;
