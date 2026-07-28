import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';
import { WishlistContext } from '../context/WishlistContext';
import orderService from '../services/orderService';
import { FaUser, FaHeart, FaTruck, FaShoppingBag, FaArrowRight } from 'react-icons/fa';

const Dashboard = () => {
  const { userInfo } = useContext(AuthContext);
  const { wishlistItems } = useContext(WishlistContext);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      try {
        const list = await orderService.getMyOrders();
        // Take the top 2 recent orders
        setRecentOrders(list.slice(0, 2) || []);
      } catch (err) {
        console.error('Failed to fetch recent orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentOrders();
  }, []);

  const addr = userInfo?.shippingAddress || {};
  const hasAddress = addr.street || addr.city;

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Side navigation control panel */}
      <div className="md:w-64 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Console Panel */}
      <main className="flex-grow space-y-6">
        {/* Welcome Greeting Banner */}
        <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 lg:p-8 relative overflow-hidden shadow-md">
          <div className="absolute top-0 right-0 w-40 h-40 bg-primary-600/10 rounded-full blur-2xl" />
          <div className="relative z-10 space-y-2">
            <span className="text-[10px] text-primary-400 font-extrabold uppercase tracking-widest block">User Dashboard</span>
            <h1 className="text-2xl lg:text-3xl font-black">Welcome back, {userInfo?.name}!</h1>
            <p className="text-xs text-slate-400 max-w-md">
              From your dashboard you can easily check order tracking status, edit shipping details, and modify passwords.
            </p>
          </div>
        </section>

        {/* Stats widgets grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {/* Total Orders Card */}
          <div className="bg-white dark:bg-slate-800/45 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
            <span className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-500 rounded-xl text-lg">
              <FaShoppingBag />
            </span>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Orders</span>
              <span className="text-lg font-black text-slate-800 dark:text-slate-100">
                {recentOrders.length > 0 ? recentOrders.length : 0}
              </span>
            </div>
          </div>

          {/* Bookmarks Card */}
          <div className="bg-white dark:bg-slate-800/45 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
            <span className="p-3 bg-red-50 dark:bg-red-950/20 text-red-500 rounded-xl text-lg">
              <FaHeart />
            </span>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Wishlist Saved</span>
              <span className="text-lg font-black text-slate-800 dark:text-slate-100">
                {wishlistItems.length}
              </span>
            </div>
          </div>

          {/* Address Card */}
          <div className="bg-white dark:bg-slate-800/45 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm flex items-center gap-4">
            <span className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-xl text-lg">
              <FaTruck />
            </span>
            <div className="overflow-hidden">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Shipping To</span>
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 block truncate max-w-[150px]">
                {hasAddress ? `${addr.city}, ${addr.country}` : 'Not set'}
              </span>
            </div>
          </div>
        </section>

        {/* Recent Purchases & Profile quick edits split */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders List */}
          <div className="bg-white dark:bg-slate-800/45 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Recent Purchases</h3>
              <Link to="/orders" className="text-xs text-primary-650 hover:underline flex items-center gap-1">
                All Orders <FaArrowRight size={8} />
              </Link>
            </div>

            {loading ? (
              <Loader />
            ) : recentOrders.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4">No recent purchases found.</p>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((item) => (
                  <div key={item._id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/30 rounded-xl text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 block">ID: #{item._id.substring(0, 8)}...</span>
                      <span className="font-bold text-slate-750 dark:text-slate-250 block mt-0.5">
                        ${item.totalPrice.toFixed(2)}
                      </span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      item.status === 'Delivered' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-650'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Profile Summary details */}
          <div className="bg-white dark:bg-slate-800/45 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Personal Information</h3>
              <Link to="/profile" className="text-xs text-primary-650 hover:underline">
                Edit Settings
              </Link>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">Account Email</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{userInfo?.email}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 font-bold block">Default Destination Address</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {hasAddress ? (
                    `${addr.street}, ${addr.city}, ${addr.state} ${addr.zip}, ${addr.country}`
                  ) : (
                    <span className="italic text-slate-400">No address set. Update profile configurations.</span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
