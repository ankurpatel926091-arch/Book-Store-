import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { WishlistContext } from '../context/WishlistContext';
import { motion } from 'framer-motion';
import { FaStar, FaHeart, FaRegHeart, FaShoppingCart } from 'react-icons/fa';

const BookCard = ({ book }) => {
  const { addToCart } = useContext(CartContext);
  const { toggleWishlist, checkIsInWishlist } = useContext(WishlistContext);

  const isInWishlist = checkIsInWishlist(book._id);

  // Pricing calculations
  const price = book.price;
  const discountPrice = book.discountPrice;
  const hasDiscount = discountPrice > 0 && discountPrice < price;
  const currentPrice = hasDiscount ? discountPrice : price;
  const savePercent = hasDiscount ? Math.round(((price - discountPrice) / price) * 100) : 0;

  // Stock Badge
  let stockBadge = null;
  if (book.stock === 0) {
    stockBadge = (
      <span className="absolute top-3 left-3 bg-red-500/90 text-white text-[10px] font-extrabold uppercase px-2 py-1 rounded-lg backdrop-blur-sm shadow-sm z-10">
        Out of stock
      </span>
    );
  } else if (book.stock < 5) {
    stockBadge = (
      <span className="absolute top-3 left-3 bg-amber-500/90 text-white text-[10px] font-extrabold uppercase px-2 py-1 rounded-lg backdrop-blur-sm shadow-sm z-10 animate-pulse">
        Only {book.stock} left
      </span>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="hover-lift group relative bg-white/80 dark:bg-slate-800/40 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-700/50 shadow-sm hover:border-primary-200 dark:hover:border-primary-900/50 transition-all duration-300 flex flex-col h-full"
    >
      {/* Cover Image Panel */}
      <div className="relative aspect-[3/4] overflow-hidden bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-2">
        {stockBadge}

        {hasDiscount && (
          <span className="absolute top-3 right-3 bg-indigo-500 text-white text-[10px] font-extrabold uppercase px-2 py-1 rounded-lg shadow-sm z-10">
            -{savePercent}%
          </span>
        )}

        <img
          src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=600&auto=format&fit=crop'}
          alt={book.title}
          className="h-full w-full object-contain rounded-xl transform group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Floating Quick Action Overlay */}
        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 z-20">
          <button
            onClick={() => toggleWishlist(book)}
            className="p-3 rounded-full bg-white text-slate-800 hover:text-red-500 hover:scale-110 shadow-lg transition-all"
            title="Add to Wishlist"
          >
            {isInWishlist ? <FaHeart className="text-red-500" /> : <FaRegHeart />}
          </button>
          {book.stock > 0 && (
            <button
              onClick={() => addToCart(book, 1)}
              className="p-3 rounded-full bg-primary-600 text-white hover:bg-primary-700 hover:scale-110 shadow-lg transition-all"
              title="Add to Cart"
            >
              <FaShoppingCart />
            </button>
          )}
        </div>
      </div>

      {/* Info Details */}
      <div className="p-4 flex-grow flex flex-col justify-between">
        <div>
          {/* Category */}
          <span className="text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-widest block mb-1">
            {book.category?.name || 'Book'}
          </span>

          {/* Title */}
          <Link to={`/books/${book._id}`}>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors mb-0.5">
              {book.title}
            </h3>
          </Link>

          {/* Author */}
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">by {book.author}</p>

          {/* Ratings Summary */}
          <div className="flex items-center gap-1.5 mb-3">
            <div className="flex text-amber-400 text-xs">
              {Array.from({ length: 5 }).map((_, idx) => (
                <FaStar
                  key={idx}
                  className={idx < Math.round(book.ratings) ? 'text-amber-400' : 'text-slate-200 dark:text-slate-700'}
                />
              ))}
            </div>
            <span className="text-[10px] font-bold text-slate-400">({book.numReviews})</span>
          </div>
        </div>

        {/* Pricing Summary */}
        <div className="flex items-baseline justify-between pt-3 border-t border-slate-50 dark:border-slate-800">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-800 dark:text-slate-100">
              ${currentPrice.toFixed(2)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">${price.toFixed(2)}</span>
            )}
          </div>
          <Link
            to={`/books/${book._id}`}
            className="text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default BookCard;
