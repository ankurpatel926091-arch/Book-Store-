import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { WishlistContext } from '../context/WishlistContext';
import { CartContext } from '../context/CartContext';
import { FaTrash, FaShoppingCart } from 'react-icons/fa';

const WishlistItem = ({ book }) => {
  const { toggleWishlist } = useContext(WishlistContext);
  const { addToCart } = useContext(CartContext);

  if (!book) return null;

  const inStock = book.stock > 0;
  const price = book.discountPrice > 0 ? book.discountPrice : book.price;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm">
      {/* Book Info */}
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <img
          src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=200'}
          alt={book.title}
          className="w-14 h-18 object-contain bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800"
        />
        <div>
          <Link to={`/books/${book._id}`}>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1 transition-colors">
              {book.title}
            </h4>
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">by {book.author}</p>
          <div className="flex items-center gap-3">
            <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
              ${price.toFixed(2)}
            </span>
            <span
              className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                inStock
                  ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                  : 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400'
              }`}
            >
              {inStock ? 'In Stock' : 'Out of Stock'}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 justify-end w-full sm:w-auto">
        {inStock && (
          <button
            onClick={() => addToCart(book, 1)}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow-primary-500/20 transition-all"
          >
            <FaShoppingCart size={11} />
            Add to Cart
          </button>
        )}
        <button
          onClick={() => toggleWishlist(book)}
          className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-500 transition-colors"
          title="Remove from Wishlist"
        >
          <FaTrash size={12} />
        </button>
      </div>
    </div>
  );
};

export default WishlistItem;
