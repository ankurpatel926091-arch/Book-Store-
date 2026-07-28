import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { FaTrash, FaMinus, FaPlus } from 'react-icons/fa';

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useContext(CartContext);
  const book = item.book;

  if (!book) return null;

  const price = item.price;
  const lineTotal = price * item.quantity;

  const handleDecrease = () => {
    if (item.quantity > 1) {
      updateQuantity(book._id, item.quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (book.stock > item.quantity) {
      updateQuantity(book._id, item.quantity + 1);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm">
      {/* Book details */}
      <div className="flex items-center gap-4 w-full sm:w-auto">
        <img
          src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=200'}
          alt={book.title}
          className="w-16 h-20 object-contain bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-800"
        />
        <div>
          <Link to={`/books/${book._id}`}>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-primary-600 dark:hover:text-primary-400 line-clamp-1 transition-colors">
              {book.title}
            </h4>
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">by {book.author}</p>
          <span className="text-xs font-semibold text-slate-400">Unit: ${price.toFixed(2)}</span>
        </div>
      </div>

      {/* Adjusters and Line totals */}
      <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
        {/* Quantity Adjuster */}
        <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900">
          <button
            onClick={handleDecrease}
            disabled={item.quantity <= 1}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30"
          >
            <FaMinus size={10} />
          </button>
          <span className="px-4 text-sm font-bold text-slate-800 dark:text-slate-100 select-none">
            {item.quantity}
          </span>
          <button
            onClick={handleIncrease}
            disabled={book.stock <= item.quantity}
            className="p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 disabled:opacity-30"
          >
            <FaPlus size={10} />
          </button>
        </div>

        {/* Total Price & Delete Button */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 w-20 text-right">
            ${lineTotal.toFixed(2)}
          </span>
          <button
            onClick={() => removeFromCart(book._id)}
            className="p-2.5 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-500 transition-colors"
            title="Remove from Cart"
          >
            <FaTrash size={12} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartItem;
