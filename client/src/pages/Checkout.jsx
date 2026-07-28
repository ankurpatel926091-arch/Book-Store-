import React, { useContext, useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';
import orderService from '../services/orderService';
import paymentService from '../services/paymentService';
import toast from 'react-hot-toast';
import {
  FaHome,
  FaTruck,
  FaCashRegister,
  FaArrowLeft,
  FaMoneyBillWave,
  FaBolt,
  FaShieldAlt,
  FaLock,
} from 'react-icons/fa';

// ─────────────────────────────────────────────────────────────────────────────
// Utility: load the Razorpay checkout script lazily (once per session)
// ─────────────────────────────────────────────────────────────────────────────
const loadRazorpayScript = () =>
  new Promise((resolve) => {
    // Already loaded
    if (window.Razorpay) return resolve(true);

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });

// ─────────────────────────────────────────────────────────────────────────────
const Checkout = () => {
  const { cartItems, coupon, subtotal, discount, tax, shipping, total, clearCart } =
    useContext(CartContext);
  const { userInfo } = useContext(AuthContext);
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm();

  // Redirect if cart is empty
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartItems, navigate]);

  // Prepopulate address fields from user profile
  useEffect(() => {
    if (userInfo?.shippingAddress) {
      const addr = userInfo.shippingAddress;
      setValue('street', addr.street || '');
      setValue('city', addr.city || '');
      setValue('state', addr.state || '');
      setValue('zip', addr.zip || '');
      setValue('country', addr.country || '');
    }
  }, [userInfo, setValue]);

  // ── Build order payload (shared by both payment methods) ─────────────────
  const buildOrderPayload = useCallback(
    (addressData) => {
      const orderItems = cartItems.map((item) => ({
        title: item.book.title,
        quantity: item.quantity,
        price: item.price,
        coverImage: item.book.coverImage,
        book: item.book._id,
      }));

      return {
        orderItems,
        shippingAddress: {
          street: addressData.street,
          city: addressData.city,
          state: addressData.state,
          zip: addressData.zip,
          country: addressData.country,
        },
        itemsPrice: subtotal,
        taxPrice: tax,
        shippingPrice: shipping,
        discountApplied: discount,
        totalPrice: total,
      };
    },
    [cartItems, subtotal, tax, shipping, discount, total]
  );

  // ── Cash on Delivery flow ─────────────────────────────────────────────────
  const handleCOD = async (addressData) => {
    const payload = buildOrderPayload(addressData);
    const createdOrder = await orderService.createOrder({
      ...payload,
      paymentMethod: 'Cash on Delivery',
    });
    await clearCart();
    toast.success('Order placed successfully! 🎉');
    navigate(`/orders/${createdOrder._id}`);
  };

  // ── Razorpay flow ─────────────────────────────────────────────────────────
  const handleRazorpay = async (addressData) => {
    // 1. Load script
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      throw new Error(
        'Failed to load Razorpay SDK. Please check your internet connection.'
      );
    }

    // 2. Create Razorpay order on backend
    const rzpOrderData = await paymentService.createRazorpayOrder(total);

    // 3. Build order payload to send after payment verification
    const orderPayload = buildOrderPayload(addressData);

    // 4. Open Razorpay modal
    return new Promise((resolve, reject) => {
      const options = {
        key: rzpOrderData.key,
        amount: rzpOrderData.amount,
        currency: rzpOrderData.currency,
        name: 'Online Book Store',
        description: `Order of ${cartItems.length} book(s)`,
        image: '/logo.png', // use your logo if available
        order_id: rzpOrderData.orderId,
        prefill: {
          name: userInfo?.name || '',
          email: userInfo?.email || '',
          contact: '',
        },
        notes: {
          address: `${addressData.street}, ${addressData.city}`,
        },
        theme: {
          color: '#7c3aed', // primary purple to match app theme
        },
        // ── Success callback ──────────────────────────────────────────────
        handler: async (response) => {
          try {
            const verifyPayload = {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              ...orderPayload,
            };

            const result = await paymentService.verifyPayment(verifyPayload);
            resolve(result.order);
          } catch (err) {
            reject(err);
          }
        },
        // ── Modal dismissed / payment failed ─────────────────────────────
        modal: {
          ondismiss: () => {
            reject(new Error('Payment was cancelled. No charges were made.'));
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', (response) => {
        reject(
          new Error(
            response.error?.description || 'Payment failed. Please try again.'
          )
        );
      });
      rzp.open();
    });
  };

  // ── Form submit handler ───────────────────────────────────────────────────
  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      let createdOrder;

      if (paymentMethod === 'Razorpay') {
        createdOrder = await handleRazorpay(data);
        await clearCart();
        toast.success('Payment successful! Order placed. 🎉');
      } else {
        createdOrder = await handleCOD(data);
      }

      navigate(`/orders/${createdOrder._id}`);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Something went wrong';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ── Payment method option component ──────────────────────────────────────
  const PaymentOption = ({ value, icon: Icon, label, subLabel, badge }) => (
    <label
      onClick={() => setPaymentMethod(value)}
      className={`flex items-center justify-between p-4 rounded-2xl border cursor-pointer select-none transition-all duration-200 ${
        paymentMethod === value
          ? 'border-primary-500 bg-primary-50/50 dark:bg-primary-950/15 shadow-sm'
          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50'
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center ${
            paymentMethod === value
              ? 'bg-primary-100 dark:bg-primary-900/40'
              : 'bg-slate-100 dark:bg-slate-800'
          }`}
        >
          <Icon
            className={`text-base ${paymentMethod === value ? 'text-primary-600' : 'text-slate-400'}`}
          />
        </div>
        <div>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
            {label}
            {badge && (
              <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-full">
                {badge}
              </span>
            )}
          </span>
          <span className="text-[10px] text-slate-400">{subLabel}</span>
        </div>
      </div>
      <input
        type="radio"
        name="payment"
        checked={paymentMethod === value}
        readOnly
        className="text-primary-600 focus:ring-0 focus:ring-offset-0"
      />
    </label>
  );

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <FaCashRegister className="text-primary-500 text-xl" /> Secure Checkout
          </h1>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
            <FaLock className="text-slate-400" /> SSL secured · Complete your delivery address
            and payment
          </p>
        </div>
        <Link
          to="/cart"
          className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 font-semibold"
        >
          <FaArrowLeft size={10} /> Back to Cart
        </Link>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start"
      >
        {/* ── Left: Address + Payment ──────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <FaHome className="text-slate-400" /> Delivery Address
            </h3>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Street Address
                </label>
                <input
                  type="text"
                  placeholder="123 Main St, Apt 4"
                  {...register('street', { required: 'Street address is required' })}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 transition-colors ${
                    errors.street ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.street && (
                  <span className="text-xs text-red-500 font-medium">{errors.street.message}</span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    City
                  </label>
                  <input
                    type="text"
                    {...register('city', { required: 'City is required' })}
                    className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 transition-colors ${
                      errors.city ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.city && (
                    <span className="text-xs text-red-500 font-medium">{errors.city.message}</span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    State
                  </label>
                  <input
                    type="text"
                    {...register('state', { required: 'State is required' })}
                    className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 transition-colors ${
                      errors.state ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.state && (
                    <span className="text-xs text-red-500 font-medium">{errors.state.message}</span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    ZIP
                  </label>
                  <input
                    type="text"
                    {...register('zip', { required: 'ZIP is required' })}
                    className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 transition-colors ${
                      errors.zip ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                    }`}
                  />
                  {errors.zip && (
                    <span className="text-xs text-red-500 font-medium">{errors.zip.message}</span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                  Country
                </label>
                <input
                  type="text"
                  placeholder="India"
                  {...register('country', { required: 'Country is required' })}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 transition-colors ${
                    errors.country ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {errors.country && (
                  <span className="text-xs text-red-500 font-medium">{errors.country.message}</span>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <FaShieldAlt className="text-slate-400" /> Payment Method
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <PaymentOption
                value="Cash on Delivery"
                icon={FaMoneyBillWave}
                label="Cash on Delivery"
                subLabel="Pay when your book arrives"
              />
              <PaymentOption
                value="Razorpay"
                icon={FaBolt}
                label="Pay with Razorpay"
                subLabel="UPI · Cards · Net Banking · Wallets"
                badge="Secure"
              />
            </div>

            {/* Razorpay trust badges */}
            {paymentMethod === 'Razorpay' && (
              <div className="mt-3 flex flex-wrap items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-900/40">
                <FaShieldAlt className="text-emerald-500 text-sm flex-shrink-0" />
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  <span className="font-bold">256-bit SSL Secured.</span> Your payment details are
                  encrypted and never stored on our servers. Powered by{' '}
                  <span className="font-bold">Razorpay</span>.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* ── Right: Order Summary ─────────────────────────────────────────── */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-6 shadow-sm space-y-6 sticky top-4">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 pb-3 border-b border-slate-100 dark:border-slate-800">
            Order Summary ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
          </h3>

          {/* Cart items list */}
          <div className="space-y-3.5 max-h-[220px] overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.book._id} className="flex justify-between items-center gap-4 text-xs">
                <div className="flex items-center gap-2.5">
                  <img
                    src={item.book.coverImage}
                    alt={item.book.title}
                    className="w-9 h-11 object-contain rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800"
                  />
                  <div>
                    <span className="font-bold text-slate-700 dark:text-slate-200 line-clamp-1">
                      {item.book.title}
                    </span>
                    <span className="text-slate-400">Qty: {item.quantity}</span>
                  </div>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                  ₹{(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Price breakdown */}
          <div className="space-y-2.5 text-xs pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                ₹{subtotal.toFixed(2)}
              </span>
            </div>

            {discount > 0 && (
              <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                <span>Coupon Discount</span>
                <span className="font-semibold">-₹{discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Taxes (5%)</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                ₹{tax.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>Shipping</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {shipping === 0 ? (
                  <span className="text-emerald-500 font-bold uppercase text-[9px] tracking-wider">
                    Free
                  </span>
                ) : (
                  `₹${shipping.toFixed(2)}`
                )}
              </span>
            </div>

            <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-slate-100 pt-3 border-t border-slate-100 dark:border-slate-800">
              <span>Grand Total</span>
              <span className="text-primary-600 dark:text-primary-400">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold shadow-md hover:shadow-primary-500/25 transition-all duration-200 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <svg
                  className="animate-spin h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8H4z"
                  />
                </svg>
                {paymentMethod === 'Razorpay' ? 'Opening Payment...' : 'Placing Order...'}
              </>
            ) : (
              <>
                {paymentMethod === 'Razorpay' ? (
                  <>
                    <FaBolt />
                    Pay ₹{total.toFixed(2)} with Razorpay
                  </>
                ) : (
                  <>
                    <FaTruck />
                    Place Order · ₹{total.toFixed(2)}
                  </>
                )}
              </>
            )}
          </button>

          <p className="text-[10px] text-center text-slate-400 flex items-center justify-center gap-1">
            <FaLock className="text-slate-400" /> Secured by 256-bit SSL encryption
          </p>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
