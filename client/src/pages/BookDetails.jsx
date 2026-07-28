import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import bookService from '../services/bookService';
import reviewService from '../services/reviewService';
import BookCard from '../components/BookCard';
import ReviewCard from '../components/ReviewCard';
import { BookDetailSkeleton } from '../components/Loader';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FaShoppingCart,
  FaHeart,
  FaRegHeart,
  FaStar,
  FaRegStar,
  FaCalendarAlt,
  FaBuilding,
  FaBarcode,
  FaGlobe,
} from 'react-icons/fa';

const BookDetails = () => {
  const { id } = useParams();
  const { userInfo } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const { toggleWishlist, checkIsInWishlist } = useContext(WishlistContext);

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Review Form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const isInWishlist = book ? checkIsInWishlist(book._id) : false;

  useEffect(() => {
    const loadBookData = async () => {
      setLoading(true);
      try {
        const bookData = await bookService.getBookById(id);
        setBook(bookData);

        const reviewsData = await reviewService.getBookReviews(id);
        setReviews(reviewsData || []);

        const relatedData = await bookService.getRelatedBooks(id);
        setRelatedBooks(relatedData || []);
      } catch (err) {
        console.error('Failed to load book data', err);
        toast.error('Failed to load book details');
      } finally {
        setLoading(false);
      }
    };

    loadBookData();
    // Reset quantity on book change
    setQty(1);
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      toast.error('Please write a review comment');
      return;
    }

    setSubmittingReview(true);
    try {
      await reviewService.createReview({
        bookId: book._id,
        rating,
        comment: comment.trim(),
      });

      toast.success('Review submitted successfully!');
      // Reload reviews and book stats
      const reviewsData = await reviewService.getBookReviews(book._id);
      setReviews(reviewsData || []);

      const bookData = await bookService.getBookById(book._id);
      setBook(bookData);

      // Clear form
      setComment('');
      setRating(5);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <BookDetailSkeleton />;
  }

  if (!book) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-250">Book Not Found</h3>
        <p className="text-sm text-slate-405 mt-2">The book you are looking for does not exist or has been removed.</p>
        <Link
          to="/books"
          className="mt-5 inline-block px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-sm"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  const inStock = book.stock > 0;
  const price = book.price;
  const discountPrice = book.discountPrice;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const currentPrice = hasDiscount ? discountPrice : price;
  const savePercent = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  // Format date
  const pubDate = new Date(book.publicationDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-12">
      <Helmet>
        <title>{book.title} by {book.author} | Paperback</title>
        <meta name="description" content={book.description.substring(0, 150) + '...'} />
      </Helmet>
      {/* Book Primary Details */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-start bg-white dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-3xl p-6 lg:p-8 shadow-sm">
        {/* Cover Image Panel */}
        <div className="relative aspect-[3/4] bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 flex items-center justify-center border border-slate-100 dark:border-slate-800 max-w-md mx-auto w-full">
          <img
            src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=600'}
            alt={book.title}
            className="max-h-full max-w-full object-contain rounded-xl shadow-md"
          />
          {hasDiscount && (
            <span className="absolute top-4 right-4 bg-indigo-500 text-white text-xs font-extrabold uppercase px-3 py-1 rounded-xl shadow-sm z-10">
              -{savePercent}% OFF
            </span>
          )}
        </div>

        {/* Info Column */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest block">
              {book.category?.name || 'Genre'}
            </span>
            <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
              {book.title}
            </h1>
            <p className="text-base text-slate-500 dark:text-slate-400 font-medium">by <span className="font-semibold text-slate-750 dark:text-slate-200">{book.author}</span></p>
          </div>

          {/* Review Stars summary */}
          <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-2xl w-max">
            <div className="flex text-amber-400 text-sm">
              {Array.from({ length: 5 }).map((_, idx) => (
                <span key={idx}>
                  {idx < Math.round(book.ratings) ? <FaStar /> : <FaRegStar className="text-slate-200 dark:text-slate-700" />}
                </span>
              ))}
            </div>
            <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">{book.ratings.toFixed(1)}</span>
            <span className="text-xs text-slate-400">({book.numReviews} reader reviews)</span>
          </div>

          {/* Pricing Box */}
          <div className="p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Book Price</span>
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">
                  ${currentPrice.toFixed(2)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-slate-400 line-through">${price.toFixed(2)}</span>
                )}
              </div>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Availability</span>
              <span
                className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg ${
                  inStock
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                    : 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400'
                }`}
              >
                {inStock ? `${book.stock} In Stock` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-250 uppercase tracking-wider">Description</h3>
            <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed">
              {book.description}
            </p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 gap-4 border-t border-b border-slate-100 dark:border-slate-800 py-4 text-xs">
            <div className="flex items-center gap-2.5">
              <FaBarcode className="text-slate-400 text-sm" />
              <div>
                <span className="text-slate-400 block">ISBN</span>
                <span className="font-bold text-slate-700 dark:text-slate-205">{book.ISBN}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <FaBuilding className="text-slate-400 text-sm" />
              <div>
                <span className="text-slate-400 block">Publisher</span>
                <span className="font-bold text-slate-700 dark:text-slate-205">{book.publisher}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <FaCalendarAlt className="text-slate-400 text-sm" />
              <div>
                <span className="text-slate-400 block">Published</span>
                <span className="font-bold text-slate-700 dark:text-slate-205">{pubDate}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <FaGlobe className="text-slate-400 text-sm" />
              <div>
                <span className="text-slate-400 block">Language</span>
                <span className="font-bold text-slate-700 dark:text-slate-205">{book.language}</span>
              </div>
            </div>
          </div>

          {/* Add to Cart Actions */}
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center pt-2">
            {inStock && (
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900 w-max self-center sm:self-auto">
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  className="px-3.5 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  -
                </button>
                <span className="px-5 font-bold text-slate-800 dark:text-slate-100 select-none">
                  {qty}
                </span>
                <button
                  onClick={() => setQty(Math.min(book.stock, qty + 1))}
                  className="px-3.5 py-3 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  +
                </button>
              </div>
            )}

            <div className="flex gap-3 flex-grow">
              <button
                onClick={() => toggleWishlist(book)}
                className={`flex-grow sm:flex-grow-0 p-3 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  isInWishlist
                    ? 'border-red-200 text-red-500 bg-red-50/50 dark:border-red-950/20 dark:bg-red-950/10'
                    : 'border-slate-200 dark:border-slate-750 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {isInWishlist ? (
                  <>
                    <FaHeart /> Bookmarked
                  </>
                ) : (
                  <>
                    <FaRegHeart /> Add to Wishlist
                  </>
                )}
              </button>
              {inStock ? (
                <button
                  onClick={() => addToCart(book, qty)}
                  className="btn-shine flex-grow py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-primary-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <FaShoppingCart />
                  Add to Cart - ${(currentPrice * qty).toFixed(2)}
                </button>
              ) : (
                <button
                  disabled
                  className="flex-grow py-3 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 rounded-xl text-sm font-semibold cursor-not-allowed text-center"
                >
                  Out of Stock
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Review Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Submit Review Column */}
        <div className="lg:col-span-1 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Customer Ratings</h2>

          {userInfo ? (
            <form
              onSubmit={handleReviewSubmit}
              className="p-5 bg-white dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-3xl space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-250">Write a Review</h3>

              {/* Star Rating select */}
              <div className="space-y-2">
                <label className="text-xs text-slate-400 font-medium block">Rating Score</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="text-amber-400 text-xl focus:outline-none"
                    >
                      {star <= rating ? <FaStar /> : <FaRegStar className="text-slate-300" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comment text */}
              <div className="space-y-2">
                <label className="text-xs text-slate-400 font-medium block">Comment</label>
                <textarea
                  rows="4"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts about this book..."
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-850 dark:text-slate-100 focus:outline-none focus:border-primary-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white text-xs font-semibold rounded-xl transition-all shadow-md"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="p-6 bg-slate-50 dark:bg-slate-800/10 border border-slate-100 dark:border-slate-800 rounded-3xl text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                Please log in to submit a rating and review for this book.
              </p>
              <Link
                to="/login"
                className="px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold rounded-xl shadow-sm inline-block"
              >
                Sign In
              </Link>
            </div>
          )}
        </div>

        {/* Existing Reviews List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Reviews ({reviews.length})</h2>

          {reviews.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl text-slate-400 text-sm">
              No reviews yet. Be the first to review this book!
            </div>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
              {reviews.map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Related Books Section */}
      {relatedBooks.length > 0 && (
        <section className="space-y-6 border-t border-slate-200/50 dark:border-slate-800 pt-10">
          <div>
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Related Books</h2>
            <p className="text-xs text-slate-400 mt-1">Other books in the same category</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedBooks.map((relatedBook) => (
              <BookCard key={relatedBook._id} book={relatedBook} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default BookDetails;
