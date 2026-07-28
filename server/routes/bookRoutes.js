const express = require('express');
const router = express.Router();
const {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getRelatedBooks,
} = require('../controllers/bookController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateBook } = require('../validators/bookValidator');
const upload = require('../middleware/uploadMiddleware');

// Public routes
router.get('/', getBooks);
router.get('/:id', getBookById);
router.get('/:id/related', getRelatedBooks);

// Admin-only routes
router.post('/', protect, admin, upload.single('coverImage'), validateBook, createBook);
router.put('/:id', protect, admin, upload.single('coverImage'), updateBook);
router.delete('/:id', protect, admin, deleteBook);

module.exports = router;
