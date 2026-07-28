const Wishlist = require('../models/Wishlist');
const Book = require('../models/Book');

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = async (req, res, next) => {
  try {
    let wishlist = await Wishlist.findOne({ user: req.user._id }).populate('books');

    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        books: [],
      });
    }

    res.json(wishlist);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle wishlist item (add/remove)
// @route   POST /api/wishlist/toggle
// @access  Private
const toggleWishlistItem = async (req, res, next) => {
  const { bookId } = req.body;

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    let wishlist = await Wishlist.findOne({ user: req.user._id });
    if (!wishlist) {
      wishlist = await Wishlist.create({
        user: req.user._id,
        books: [],
      });
    }

    const itemExistsIndex = wishlist.books.indexOf(bookId);

    if (itemExistsIndex > -1) {
      // Remove item
      wishlist.books.splice(itemExistsIndex, 1);
      await wishlist.save();
      const populated = await wishlist.populate('books');
      return res.json({
        message: 'Book removed from wishlist',
        wishlist: populated,
      });
    } else {
      // Add item
      wishlist.books.push(bookId);
      await wishlist.save();
      const populated = await wishlist.populate('books');
      return res.json({
        message: 'Book added to wishlist',
        wishlist: populated,
      });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWishlist,
  toggleWishlistItem,
};
