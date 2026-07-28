const express = require('express');
const router = express.Router();
const {
  getCoupons,
  createCoupon,
  deleteCoupon,
  validateCoupon,
} = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware');

// Validating coupon is protected but accessible by all users
router.post('/validate', protect, validateCoupon);

// Admin-only operations
router.get('/', protect, admin, getCoupons);
router.post('/', protect, admin, createCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

module.exports = router;
