const express = require('express');
const router = express.Router();
const {
  getCart,
  syncCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
} = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // Secure all endpoints in this route file

router.get('/', getCart);
router.post('/sync', syncCart);
router.post('/add', addToCart);
router.put('/update', updateCartItemQuantity);
router.delete('/remove/:bookId', removeFromCart);
router.delete('/clear', clearCart);

module.exports = router;
