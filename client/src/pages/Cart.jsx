import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import CartItem from '../components/CartItem';
import { FaTag, FaArrowRight, FaTrashAlt, FaTicketAlt } from 'react-icons/fa';

const Cart = () => {
  const {
    cartItems,
    coupon,
    applyCoupon,
    removeCoupon,
    clearCart,
    subtotal,
    discount,
    tax,
    shipping,
    total,
  } = useContext(CartContext);

  const [couponInput, setCouponInput] = useState('');
  const [validating, setValidating] = useState(false);
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;

    setValidating(true);
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setValidating(false);
    }
  };

  const handleCheckout = () => {
    if (cartItems.length > 0) {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20 bg-white dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-8 shadow-sm">
        <div className="w-20 h-20 bg-primary-50 dark:bg-primary-950/20 text-primary-650 dark:text-primary-400 rounded-full flex items-center justify-center mx-auto mb-6">
          <FaTrashAlt size={28} />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Your Cart is Empty</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
          Before you checkout, you must add some books to your cart. Explore our catalog!
        </p>
        <Link
          to="/books"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white text-sm font-semibold rounded-xl shadow-md transition-all"
        >
          Browse Books <FaArrowRight size={11} />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Your Shopping Cart</h1>
        <p className="text-xs text-slate-400 mt-1">Review items and discounts before proceeding to checkout</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center px-2 text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Items ({cartItems.length})</span>
            <button
              onClick={clearCart}
              className="text-red-500 hover:underline flex items-center gap-1.5"
            >
              Clear Cart
            </button>
          </div>

          <div className="space-y-4">
            {cartItems.map((item) => (
              <CartItem key={item.book._id} item={item} />
            ))}
          </div>
        </div>

        {/* Invoice Summary Box */}
        <div className="space-y-6 lg:col-span-1">
          {/* Coupon Input */}
          <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-205 flex items-center gap-2">
              <FaTicketAlt className="text-primary-500" /> Have a Coupon?
            </h3>
            {coupon ? (
              <div className="flex items-center justify-between p-3 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-950 rounded-xl">
                <div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider block">
                    Code: {coupon.code}
                  </span>
                  <span className="text-[10px] text-slate-400">-{coupon.discountPercent}% Discount Applied</span>
                </div>
                <button
                  onClick={removeCoupon}
                  className="text-xs text-red-500 hover:underline font-semibold"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="COUPONCODE"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-800 dark:text-slate-100 focus:outline-none uppercase"
                />
                <button
                  type="submit"
                  disabled={validating || !couponInput.trim()}
                  className="bg-primary-600 hover:bg-primary-700 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm disabled:opacity-50"
                >
                  {validating ? 'Applying...' : 'Apply'}
                </button>
              </form>
            )}
          </div>

          {/* Invoice pricing list */}
          <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-205 pb-3 border-b border-slate-100 dark:border-slate-800">
              Bill Summary
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">${subtotal.toFixed(2)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                  <span>Coupon Discount</span>
                  <span className="font-semibold">-${discount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Estimated Taxes (5%)</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">${tax.toFixed(2)}</span>
              </div>

              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>Shipping Fees</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {shipping === 0 ? <span className="text-emerald-500 font-bold uppercase text-[10px]">Free</span> : `$${shipping.toFixed(2)}`}
                </span>
              </div>

              <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-slate-100 pt-3 border-t border-slate-100 dark:border-slate-800">
                <span>Grand Total</span>
                <span className="text-primary-600 dark:text-primary-400">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-semibold shadow-md hover:shadow-primary-500/20 transition-all flex items-center justify-center gap-2"
            >
              Proceed to Checkout <FaArrowRight size={10} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
