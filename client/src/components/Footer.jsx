import React from 'react';
import { Link } from 'react-router-dom';
import { FaBook, FaFacebook, FaTwitter, FaInstagram, FaGithub } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white">
              <FaBook className="text-primary-400" />
              <span className="font-extrabold tracking-tight">Paperback</span>
            </Link>
            <p className="text-sm text-slate-400">
              Your neighborhood digital bookstore. Discover, collect, and read your next favorite books online. Production-ready, secure, and intuitive.
            </p>
            <div className="flex gap-4 text-slate-400">
              <a href="#" className="hover:text-primary-400 transition-colors"><FaFacebook size={18} /></a>
              <a href="#" className="hover:text-primary-400 transition-colors"><FaTwitter size={18} /></a>
              <a href="#" className="hover:text-primary-400 transition-colors"><FaInstagram size={18} /></a>
              <a href="#" className="hover:text-primary-400 transition-colors"><FaGithub size={18} /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/books" className="hover:text-primary-400 transition-colors">All Books</Link></li>
              <li><Link to="/categories" className="hover:text-primary-400 transition-colors">Categories</Link></li>
              <li><Link to="/cart" className="hover:text-primary-400 transition-colors">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-primary-400 transition-colors">My Wishlist</Link></li>
            </ul>
          </div>

          {/* Account & Support */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Account</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/profile" className="hover:text-primary-400 transition-colors">Profile Details</Link></li>
              <li><Link to="/orders" className="hover:text-primary-400 transition-colors">Order History</Link></li>
              <li><Link to="/login" className="hover:text-primary-400 transition-colors">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-primary-400 transition-colors">Create Account</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Stay Connected</h3>
            <p className="text-sm text-slate-400">
              Subscribe to get updates on new releases, special discounts, and author events.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email"
                className="bg-slate-800 border border-slate-700 rounded-xl px-4 py-2 text-sm text-white w-full focus:outline-none focus:border-primary-500"
              />
              <button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-12 pt-8 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© {new Date().getFullYear()} Paperback Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
