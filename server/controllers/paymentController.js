const crypto = require('crypto');
const razorpay = require('../config/razorpay');
const Order = require('../models/Order');
const Book = require('../models/Book');
const Cart = require('../models/Cart');

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a Razorpay order (initiate payment session)
// @route   POST /api/payments/razorpay/create-order
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const createRazorpayOrder = async (req, res, next) => {
  const { amount, currency = 'INR', receipt } = req.body;

  if (!amount || amount <= 0) {
    res.status(400);
    return next(new Error('A valid payment amount is required'));
  }

  try {
    // Razorpay requires amount in smallest currency unit (paise for INR)
    const options = {
      amount: Math.round(amount * 100), // e.g., ₹299 → 29900 paise
      currency,
      receipt: receipt || `receipt_${Date.now()}`,
    };

    const razorpayOrder = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      receipt: razorpayOrder.receipt,
      // Send the publishable key to the frontend
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay create-order error:', error);
    res.status(502);
    next(new Error('Failed to create Razorpay order. Please try again.'));
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Verify Razorpay payment signature & create order in DB
// @route   POST /api/payments/razorpay/verify
// @access  Private
// ─────────────────────────────────────────────────────────────────────────────
const verifyRazorpayPayment = async (req, res, next) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    // Order payload to save in MongoDB after payment succeeds
    orderItems,
    shippingAddress,
    itemsPrice,
    taxPrice,
    shippingPrice,
    discountApplied,
    totalPrice,
  } = req.body;

  // ── 1. Verify HMAC Signature ──────────────────────────────────────────────
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    res.status(400);
    return next(new Error('Payment verification failed: Invalid signature'));
  }

  // ── 2. Validate stock availability ───────────────────────────────────────
  try {
    for (const item of orderItems) {
      const book = await Book.findById(item.book);
      if (!book) {
        res.status(404);
        return next(new Error(`Book not found: ${item.title}`));
      }
      if (book.stock < item.quantity) {
        res.status(400);
        return next(
          new Error(`Insufficient stock for "${book.title}". Available: ${book.stock}`)
        );
      }
    }

    // ── 3. Deduct stock ────────────────────────────────────────────────────
    for (const item of orderItems) {
      await Book.findByIdAndUpdate(item.book, {
        $inc: { stock: -item.quantity },
      });
    }

    // ── 4. Create Order document in MongoDB ───────────────────────────────
    const order = await Order.create({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod: 'Razorpay',
      paymentResult: {
        id: razorpay_payment_id,
        status: 'paid',
        update_time: new Date().toISOString(),
        email_address: req.user.email,
      },
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountApplied: discountApplied || 0,
      totalPrice,
      isPaid: true,
      paidAt: Date.now(),
    });

    // ── 5. Clear user's cart ──────────────────────────────────────────────
    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { items: [], totalPrice: 0 }
    );

    res.status(201).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error('Razorpay verify error:', error);
    next(error);
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
};
