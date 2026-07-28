const { check, validationResult } = require('express-validator');

// Validation errors middleware check
const validateResults = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array().map((err) => err.msg).join(', '),
    });
  }
  next();
};

const validateBook = [
  check('title', 'Book title is required').notEmpty().trim(),
  check('author', 'Author name is required').notEmpty().trim(),
  check('category', 'Category ID is required').notEmpty().isMongoId(),
  check('price', 'Regular price must be a valid positive number').isFloat({ min: 0 }),
  check('discountPrice', 'Discount price must be a valid positive number').optional().isFloat({ min: 0 }),
  check('stock', 'Stock must be a positive integer').isInt({ min: 0 }),
  check('ISBN', 'ISBN is required').notEmpty().trim(),
  check('language', 'Language is required').notEmpty().trim(),
  check('publisher', 'Publisher is required').notEmpty().trim(),
  check('publicationDate', 'Publication date is required').notEmpty().isISO8601(),
  check('description', 'Description is required').notEmpty().trim(),
  validateResults,
];

module.exports = {
  validateBook,
};
