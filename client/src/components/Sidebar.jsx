import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import {
  FaUser,
  FaShoppingBag,
  FaBook,
  FaTags,
  FaTicketAlt,
  FaChartPie,
  FaUsers,
  FaSignOutAlt,
} from 'react-icons/fa';

const Sidebar = () => {
  const location = useLocation();
  const { userInfo, logout } = useAuth();
  const isAdminPath = location.pathname.startsWith('/admin');

  const adminLinks = [
    { label: 'Dashboard Stats', path: '/admin', icon: <FaChartPie /> },
    { label: 'Manage Books', path: '/admin/books', icon: <FaBook /> },
    { label: 'Manage Categories', path: '/admin/categories', icon: <FaTags /> },
    { label: 'Manage Orders', path: '/admin/orders', icon: <FaShoppingBag /> },
  ];

  const userLinks = [
    { label: 'My Profile', path: '/profile', icon: <FaUser /> },
    { label: 'My Orders', path: '/orders', icon: <FaShoppingBag /> },
  ];

  const activeLinks = isAdminPath ? adminLinks : userLinks;

  return (
    <aside className="w-full md:w-64 bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-100 dark:border-slate-700/50 shadow-sm flex flex-col gap-6">
      {/* Header Profile Summary */}
      <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-700">
        <img
          src={userInfo?.profileImage || `https://ui-avatars.com/api/?name=${encodeURIComponent(userInfo?.name || 'User')}&background=8b5cf6&color=fff`}
          alt="User Profile"
          className="w-10 h-10 rounded-full object-cover border border-primary-100 dark:border-primary-900"
        />
        <div className="overflow-hidden">
          <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">{userInfo?.name}</h4>
          <span className="text-[10px] text-primary-600 dark:text-primary-400 font-bold uppercase tracking-wider">
            {userInfo?.role}
          </span>
        </div>
      </div>

      {/* Menu Links */}
      <nav className="flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0">
        {activeLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/30'
              }`}
            >
              <span className={isActive ? 'text-primary-500' : 'text-slate-400'}>{link.icon}</span>
              {link.label}
            </Link>
          );
        })}

        <button
          onClick={logout}
          className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/10 text-left whitespace-nowrap border-t border-slate-50 dark:border-slate-800 md:mt-4 pt-4"
        >
          <FaSignOutAlt className="text-red-400" />
          Logout
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
