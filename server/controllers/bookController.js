const Book = require('../models/Book');
const Category = require('../models/Category');
const { uploadToCloudinary, deleteFromCloudinary } = require('../services/cloudinaryService');

// Helper to extract Cloudinary public ID from URL
const getPublicIdFromUrl = (url) => {
  if (!url) return null;
  // Cloudinary URL format: .../upload/v1234567/folder/public_id.jpg
  try {
    const parts = url.split('/upload/');
    if (parts.length < 2) return null;
    const subParts = parts[1].split('/');
    // Skip version tag (starts with v)
    const folderAndFile = subParts.slice(1).join('/');
    const publicId = folderAndFile.substring(0, folderAndFile.lastIndexOf('.'));
    return publicId;
  } catch (error) {
    return null;
  }
};

// @desc    Get all books with filter, search, sort, pagination
// @route   GET /api/books
// @access  Public
const getBooks = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 8;
    const skip = (page - 1) * limit;

    // Build query conditions
    const query = {};

    // Search query
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { author: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // Category filter
    if (req.query.category) {
      // Find category by slug or by ID
      const categoryDoc = await Category.findOne({
        $or: [{ slug: req.query.category }, { _id: req.query.category.match(/^[0-9a-fA-F]{24}$/) ? req.query.category : null }],
      });
      if (categoryDoc) {
        query.category = categoryDoc._id;
      } else {
        // If not found, return empty list immediately
        return res.json({ books: [], page, pages: 0, totalBooks: 0 });
      }
    }

    // Price range filters
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }

    // Badge filter
    if (req.query.isFeatured) query.isFeatured = true;
    if (req.query.isPopular) query.isPopular = true;
    if (req.query.isBestseller) query.isBestseller = true;

    // Sorting
    let sortQuery = { createdAt: -1 }; // default newest
    if (req.query.sort) {
      switch (req.query.sort) {
        case 'price-asc':
          sortQuery = { price: 1 };
          break;
        case 'price-desc':
          sortQuery = { price: -1 };
          break;
        case 'rating':
          sortQuery = { ratings: -1 };
          break;
        case 'newest':
          sortQuery = { createdAt: -1 };
          break;
        default:
          sortQuery = { createdAt: -1 };
      }
    }

    const totalBooks = await Book.countDocuments(query);
    const books = await Book.find(query)
      .populate('category', 'name slug')
      .sort(sortQuery)
      .skip(skip)
      .limit(limit);

    res.json({
      books,
      page,
      pages: Math.ceil(totalBooks / limit),
      totalBooks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single book details
// @route   GET /api/books/:id
// @access  Public
const getBookById = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate('category', 'name slug');

    if (book) {
      res.json(book);
    } else {
      res.status(404);
      return next(new Error('Book not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Create a book
// @route   POST /api/books
// @access  Private/Admin
const createBook = async (req, res, next) => {
  try {
    const {
      title,
      author,
      category,
      price,
      discountPrice,
      stock,
      ISBN,
      language,
      publisher,
      publicationDate,
      description,
      isFeatured,
      isPopular,
      isBestseller,
    } = req.body;

    let coverImage = '';

    // Handle cover image upload to Cloudinary
    if (req.file) {
      const uploadResult = await uploadToCloudinary(req.file.path, 'books');
      if (uploadResult) {
        coverImage = uploadResult.url;
      }
    }

    const book = new Book({
      title,
      author,
      category,
      price,
      discountPrice: discountPrice || 0,
      stock,
      ISBN,
      language,
      publisher,
      publicationDate,
      description,
      coverImage,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      isPopular: isPopular === 'true' || isPopular === true,
      isBestseller: isBestseller === 'true' || isBestseller === true,
    });

    const createdBook = await book.save();
    res.status(201).json(createdBook);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a book
// @route   PUT /api/books/:id
// @access  Private/Admin
const updateBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    const fieldsToUpdate = [
      'title', 'author', 'category', 'price', 'discountPrice', 'stock',
      'ISBN', 'language', 'publisher', 'publicationDate', 'description'
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        book[field] = req.body[field];
      }
    });

    if (req.body.isFeatured !== undefined) {
      book.isFeatured = req.body.isFeatured === 'true' || req.body.isFeatured === true;
    }
    if (req.body.isPopular !== undefined) {
      book.isPopular = req.body.isPopular === 'true' || req.body.isPopular === true;
    }
    if (req.body.isBestseller !== undefined) {
      book.isBestseller = req.body.isBestseller === 'true' || req.body.isBestseller === true;
    }

    // Handle new cover image upload
    if (req.file) {
      // Delete old cover image from Cloudinary
      if (book.coverImage) {
        const publicId = getPublicIdFromUrl(book.coverImage);
        if (publicId) {
          await deleteFromCloudinary(publicId);
        }
      }

      const uploadResult = await uploadToCloudinary(req.file.path, 'books');
      if (uploadResult) {
        book.coverImage = uploadResult.url;
      }
    }

    const updatedBook = await book.save();
    res.json(updatedBook);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private/Admin
const deleteBook = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    // Delete image from Cloudinary
    if (book.coverImage) {
      const publicId = getPublicIdFromUrl(book.coverImage);
      if (publicId) {
        await deleteFromCloudinary(publicId);
      }
    }

    await Book.deleteOne({ _id: req.params.id });
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get related books
// @route   GET /api/books/:id/related
// @access  Public
const getRelatedBooks = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);

    if (!book) {
      res.status(404);
      return next(new Error('Book not found'));
    }

    // Find books in the same category, excluding this book
    const related = await Book.find({
      category: book.category,
      _id: { $ne: book._id },
    })
      .populate('category', 'name slug')
      .limit(4);

    res.json(related);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  getRelatedBooks,
};
