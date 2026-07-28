import React, { createContext, useState, useEffect, useContext } from 'react';
import wishlistService from '../services/wishlistService';
import { AuthContext } from './AuthContext';
import toast from 'react-hot-toast';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { userInfo } = useContext(AuthContext);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load wishlist initially
  useEffect(() => {
    const fetchWishlist = async () => {
      if (userInfo) {
        setLoading(true);
        try {
          const dbWishlist = await wishlistService.getWishlist();
          if (dbWishlist && dbWishlist.books) {
            setWishlistItems(dbWishlist.books);
          }
        } catch (error) {
          console.error('Failed to load wishlist from database:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Local storage fallback
        const localWishlist = localStorage.getItem('wishlistItems');
        if (localWishlist) {
          try {
            setWishlistItems(JSON.parse(localWishlist));
          } catch (e) {
            localStorage.removeItem('wishlistItems');
          }
        }
      }
    };

    fetchWishlist();
  }, [userInfo]);

  const toggleWishlist = async (book) => {
    if (userInfo) {
      try {
        const response = await wishlistService.toggleWishlist(book._id);
        setWishlistItems(response.wishlist.books);
        toast.success(response.message);
      } catch (error) {
        const msg = error.response?.data?.message || error.message;
        toast.error(msg);
      }
    } else {
      // Local storage flow
      const items = [...wishlistItems];
      const index = items.findIndex((item) => item._id === book._id);

      if (index > -1) {
        items.splice(index, 1);
        setWishlistItems(items);
        localStorage.setItem('wishlistItems', JSON.stringify(items));
        toast.success('Book removed from wishlist');
      } else {
        items.push(book);
        setWishlistItems(items);
        localStorage.setItem('wishlistItems', JSON.stringify(items));
        toast.success('Book added to wishlist');
      }
    }
  };

  const checkIsInWishlist = (bookId) => {
    return wishlistItems.some((item) => {
      const id = item._id || item;
      return id.toString() === bookId.toString();
    });
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        loading,
        toggleWishlist,
        checkIsInWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
