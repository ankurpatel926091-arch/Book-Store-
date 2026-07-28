import React, { createContext, useState, useEffect, useContext } from 'react';
import cartService from '../services/cartService';
import couponService from '../services/couponService';
import { AuthContext } from './AuthContext';
import toast from 'react-hot-toast';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { userInfo } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState(null); // { code, discountPercent }

  // Load cart initially
  useEffect(() => {
    const fetchCart = async () => {
      if (userInfo) {
        setLoading(true);
        try {
          const dbCart = await cartService.getCart();
          // Transform backend cart schema to simpler frontend list
          if (dbCart && dbCart.items) {
            const items = dbCart.items
              .filter((item) => item.book)
              .map((item) => ({
                book: item.book,
                quantity: item.quantity,
                price: item.price,
              }));
            setCartItems(items);
          }
        } catch (error) {
          console.error('Failed to load cart from database:', error);
        } finally {
          setLoading(false);
        }
      } else {
        // Load from local storage
        const localCart = localStorage.getItem('cartItems');
        if (localCart) {
          try {
            setCartItems(JSON.parse(localCart));
          } catch (e) {
            localStorage.removeItem('cartItems');
          }
        }
      }
    };

    fetchCart();
  }, [userInfo]);

  // Save/Sync local storage if not logged in
  const saveLocalCart = (items) => {
    setCartItems(items);
    localStorage.setItem('cartItems', JSON.stringify(items));
  };

  const showAddToCartToast = (book) => {
    toast.custom((t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-sm w-full bg-white dark:bg-slate-800 shadow-2xl rounded-2xl pointer-events-auto flex ring-1 ring-black/5 dark:ring-white/10 overflow-hidden`}
      >
        <div className="flex-1 w-0 p-3">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              <img
                className="h-12 w-9 rounded object-cover shadow-sm"
                src={book.coverImage || 'https://via.placeholder.com/150'}
                alt={book.title}
              />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <span className="text-emerald-500 text-base">✓</span> Added to Cart
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-1 font-medium">
                {book.title}
              </p>
            </div>
          </div>
        </div>
        <div className="flex border-l border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-2xl p-3 flex items-center justify-center text-xs font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    ), { duration: 3000 });
  };

  const addToCart = async (book, quantity = 1) => {
    if (book.stock <= 0) {
      toast.error('This book is currently out of stock');
      return;
    }

    if (userInfo) {
      try {
        const dbCart = await cartService.addToCart(book._id, quantity);
        const items = dbCart.items
          .filter((item) => item.book)
          .map((item) => ({
            book: item.book,
            quantity: item.quantity,
            price: item.price,
          }));
        setCartItems(items);
        showAddToCartToast(book);
      } catch (error) {
        const msg = error.response?.data?.message || error.message;
        toast.error(msg);
      }
    } else {
      // Local storage flow
      const items = [...cartItems];
      const existIndex = items.findIndex((item) => item.book._id === book._id);

      const price = book.discountPrice > 0 ? book.discountPrice : book.price;

      if (existIndex > -1) {
        const newQty = items[existIndex].quantity + quantity;
        if (book.stock < newQty) {
          toast.error(`Only ${book.stock} units in stock. Cannot add more.`);
          return;
        }
        items[existIndex].quantity = newQty;
      } else {
        items.push({
          book: book,
          quantity: quantity,
          price: price,
        });
      }

      saveLocalCart(items);
      showAddToCartToast(book);
    }
  };

  const updateQuantity = async (bookId, quantity) => {
    if (quantity < 1) return;

    if (userInfo) {
      try {
        const dbCart = await cartService.updateQuantity(bookId, quantity);
        const items = dbCart.items
          .filter((item) => item.book)
          .map((item) => ({
            book: item.book,
            quantity: item.quantity,
            price: item.price,
          }));
        setCartItems(items);
      } catch (error) {
        const msg = error.response?.data?.message || error.message;
        toast.error(msg);
      }
    } else {
      const items = [...cartItems];
      const existIndex = items.findIndex((item) => item.book._id === bookId);

      if (existIndex > -1) {
        const book = items[existIndex].book;
        if (book.stock < quantity) {
          toast.error(`Only ${book.stock} units in stock.`);
          return;
        }
        items[existIndex].quantity = quantity;
        saveLocalCart(items);
      }
    }
  };

  const removeFromCart = async (bookId) => {
    if (userInfo) {
      try {
        const dbCart = await cartService.removeFromCart(bookId);
        const items = dbCart.items
          .filter((item) => item.book)
          .map((item) => ({
            book: item.book,
            quantity: item.quantity,
            price: item.price,
          }));
        setCartItems(items);
        toast.success('Removed from cart');
      } catch (error) {
        const msg = error.response?.data?.message || error.message;
        toast.error(msg);
      }
    } else {
      const items = cartItems.filter((item) => item.book._id !== bookId);
      saveLocalCart(items);
      toast.success('Removed from cart');
    }
  };

  const clearCart = async () => {
    if (userInfo) {
      try {
        await cartService.clearCart();
        setCartItems([]);
        setCoupon(null);
      } catch (error) {
        console.error('Failed to clear cart:', error);
      }
    } else {
      saveLocalCart([]);
      setCoupon(null);
    }
  };

  const applyCoupon = async (code) => {
    try {
      const data = await couponService.validateCoupon(code);
      setCoupon(data);
      toast.success(data.message);
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      toast.error(msg);
      throw new Error(msg);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    toast.success('Coupon removed');
  };

  // Calculations
  const getSubtotal = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity * item.price, 0);
  };

  const getDiscountAmount = () => {
    if (!coupon) return 0;
    return (getSubtotal() * coupon.discountPercent) / 100;
  };

  const getTaxAmount = () => {
    const subtotal = getSubtotal() - getDiscountAmount();
    return subtotal * 0.05; // 5% tax rate
  };

  const getShippingAmount = () => {
    const subtotal = getSubtotal() - getDiscountAmount();
    if (subtotal <= 0) return 0;
    return subtotal >= 50 ? 0 : 5.0; // Free shipping above $50
  };

  const getTotal = () => {
    const subtotal = getSubtotal();
    const discount = getDiscountAmount();
    const tax = getTaxAmount();
    const shipping = getShippingAmount();
    return subtotal - discount + tax + shipping;
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        coupon,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        applyCoupon,
        removeCoupon,
        subtotal: getSubtotal(),
        discount: getDiscountAmount(),
        tax: getTaxAmount(),
        shipping: getShippingAmount(),
        total: getTotal(),
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
