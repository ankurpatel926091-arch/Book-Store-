const Review = require('../models/Review');
const Book = require('../models/Book');

// @desc    Create new review
// @route   POST /api/reviews
// @access  Private
const createBookReview = async (req, res, next) => {
  const { rating, comment, bookId } = req.body;

  try {
    const book = await Book.findById(bookId);

    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    // Check if user already reviewed this book
    const alreadyReviewed = await Review.findOne({
      book: bookId,
      user: req.user._id,
    });

    if (alreadyReviewed) {
      res.status(400);
      return next(new Error('Book already reviewed by you'));
    }

    const review = await Review.create({
      book: bookId,
      user: req.user._id,
      name: req.user.name,
      rating: Number(rating),
      comment,
    });

    // Recalculate book average rating and numReviews
    const reviews = await Review.find({ book: bookId });
    book.numReviews = reviews.length;
    book.ratings =
      reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

    await book.save();

    res.status(201).json({
      message: 'Review added successfully',
      review,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reviews for a book
// @route   GET /api/reviews/book/:bookId
// @access  Public
const getBookReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ book: req.params.bookId })
      .populate('user', 'name profileImage')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createBookReview,
  getBookReviews,
};
