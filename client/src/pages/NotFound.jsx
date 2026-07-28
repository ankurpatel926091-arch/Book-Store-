import React from 'react';
import { Link } from 'react-router-dom';
import { FaHome, FaBook } from 'react-icons/fa';
import { motion } from 'framer-motion';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6 max-w-md"
      >
        {/* Big 404 Number */}
        <div className="relative">
          <h1 className="text-[150px] font-black leading-none bg-gradient-to-br from-primary-500 to-indigo-600 bg-clip-text text-transparent select-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <FaBook className="text-5xl text-slate-200 dark:text-slate-800" />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">
            Page Not Found
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Let's get you back on track.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl text-sm font-semibold shadow-lg hover:shadow-primary-500/20 transition-all"
          >
            <FaHome /> Go Home
          </Link>
          <Link
            to="/books"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-2xl text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
          >
            <FaBook /> Browse Books
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default NotFound;
