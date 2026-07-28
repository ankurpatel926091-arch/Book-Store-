const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please add a book title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please add an author name'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Please select a category'],
    },
    price: {
      type: Number,
      required: [true, 'Please add a book price'],
      min: [0, 'Price must be a positive number'],
    },
    discountPrice: {
      type: Number,
      default: 0,
      validate: {
        validator: function (value) {
          return value <= this.price;
        },
        message: 'Discount price must be less than or equal to regular price',
      },
    },
    stock: {
      type: Number,
      required: [true, 'Please add quantity in stock'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    ISBN: {
      type: String,
      required: [true, 'Please add ISBN number'],
      unique: true,
      trim: true,
    },
    language: {
      type: String,
      required: [true, 'Please specify book language'],
      trim: true,
      default: 'English',
    },
    publisher: {
      type: String,
      required: [true, 'Please add a publisher'],
      trim: true,
    },
    publicationDate: {
      type: Date,
      required: [true, 'Please add publication date'],
    },
    description: {
      type: String,
      required: [true, 'Please add a book description'],
      trim: true,
    },
    coverImage: {
      type: String,
      default: '',
    },
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isBestseller: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Search indexes for title and author
bookSchema.index({ title: 'text', author: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
