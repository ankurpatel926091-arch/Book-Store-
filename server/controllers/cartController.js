const Cart = require('../models/Cart');
const Book = require('../models/Book');

// Recalculates total price of the cart
const recalculateCart = (cart) => {
  cart.totalPrice = cart.items.reduce((total, item) => {
    return total + item.quantity * item.price;
  }, 0);
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate('items.book');

    if (!cart) {
      cart = await Cart.create({
        user: req.user._id,
        items: [],
        totalPrice: 0,
      });
    } else {
      // Clean up cart if any books were deleted from the database
      const originalLength = cart.items.length;
      cart.items = cart.items.filter((item) => item.book != null);
      if (cart.items.length !== originalLength) {
        recalculateCart(cart);
        await cart.save();
      }
    }

    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Sync local storage cart with DB cart (upon logging in)
// @route   POST /api/cart/sync
// @access  Private
const syncCart = async (req, res, next) => {
  const { items } = req.body; // Array of { bookId, quantity }

  try {
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    // Clear existing cart and repopulate with local storage items
    cart.items = [];

    if (items && items.length > 0) {
      for (const item of items) {
        const book = await Book.findById(item.bookId || item.book);
        if (book) {
          const price = book.discountPrice > 0 ? book.discountPrice : book.price;
          cart.items.push({
            book: book._id,
            quantity: item.quantity,
            price: price,
          });
        }
      }
    }

    recalculateCart(cart);
    await cart.save();
    const populated = await cart.populate('items.book');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = async (req, res, next) => {
  const { bookId, quantity } = req.body;
  const qty = Number(quantity) || 1;

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    if (book.stock < qty) {
      res.status(400);
      return next(new Error(`Only ${book.stock} units available in stock`));
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const price = book.discountPrice > 0 ? book.discountPrice : book.price;
    const itemIndex = cart.items.findIndex((item) => item.book.toString() === bookId);

    if (itemIndex > -1) {
      // Item already in cart, update quantity
      if (book.stock < cart.items[itemIndex].quantity + qty) {
        res.status(400);
        return next(new Error(`Cannot add more. Total request exceeds stock (${book.stock})`));
      }
      cart.items[itemIndex].quantity += qty;
      cart.items[itemIndex].price = price; // update price in case it changed
    } else {
      // Add new item
      cart.items.push({
        book: bookId,
        quantity: qty,
        price: price,
      });
    }

    recalculateCart(cart);
    await cart.save();
    const populated = await cart.populate('items.book');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/update
// @access  Private
const updateCartItemQuantity = async (req, res, next) => {
  const { bookId, quantity } = req.body;
  const qty = Number(quantity);

  if (qty < 1) {
    res.status(400);
    return next(new Error('Quantity must be at least 1'));
  }

  try {
    const book = await Book.findById(bookId);
    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    if (book.stock < qty) {
      res.status(400);
      return next(new Error(`Only ${book.stock} units available in stock`));
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    const itemIndex = cart.items.findIndex((item) => item.book.toString() === bookId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity = qty;
      cart.items[itemIndex].price = book.discountPrice > 0 ? book.discountPrice : book.price;
      recalculateCart(cart);
      await cart.save();
      const populated = await cart.populate('items.book');
      res.json(populated);
    } else {
      res.status(404);
      return next(new Error('Item not found in cart'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:bookId
// @access  Private
const removeFromCart = async (req, res, next) => {
  const { bookId } = req.params;

  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    cart.items = cart.items.filter((item) => item.book.toString() !== bookId);
    recalculateCart(cart);
    await cart.save();
    const populated = await cart.populate('items.book');

    res.json(populated);
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      return next(new Error('Cart not found'));
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();

    res.json(cart);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  syncCart,
  addToCart,
  updateCartItemQuantity,
  removeFromCart,
  clearCart,
};
