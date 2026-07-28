const express = require('express');
const router = express.Router();
const { createBookReview, getBookReviews } = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');

// Public route to view reviews
router.get('/book/:bookId', getBookReviews);

// Protected route to write a review
router.post('/', protect, createBookReview);

module.exports = router;
