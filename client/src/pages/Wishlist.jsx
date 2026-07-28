import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { WishlistContext } from '../context/WishlistContext';
import WishlistItem from '../components/WishlistItem';
import { FaHeart, FaArrowLeft } from 'react-icons/fa';

const Wishlist = () => {
  const { wishlistItems, loading } = useContext(WishlistContext);

  if (wishlistItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 bg-white dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-8 shadow-sm">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaHeart size={28} />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Your Wishlist is Empty</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
          Save items you want to read later in your wishlist. Let's find some books!
        </p>
        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all"
        >
          Explore Books
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <FaHeart className="text-red-500 text-xl" /> My Wishlist
          </h1>
          <p className="text-xs text-slate-400 mt-1">Saved items in your collection</p>
        </div>
        <Link
          to="/books"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 font-semibold"
        >
          <FaArrowLeft size={10} /> Back to Catalog
        </Link>
      </div>

      <div className="space-y-4">
        {wishlistItems.map((book) => (
          <WishlistItem key={book._id || book} book={book} />
        ))}
      </div>
    </div>
  );
};

export default Wishlist;
