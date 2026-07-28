import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaBookmark } from 'react-icons/fa';

const CategoryCard = ({ category, idx = 0 }) => {
  // Rotate through 4 premium gradients
  const gradients = [
    'from-violet-500 to-purple-600',
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-rose-500 to-pink-600',
  ];

  const currentGradient = gradients[idx % gradients.length];

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
      className="h-full"
    >
      <Link
        to={`/books?category=${category.slug}`}
        className="block h-full relative rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
      >
        {/* Background Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${currentGradient} opacity-90 dark:opacity-80`} />

        {/* Dynamic Pattern Overlay */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />

        {/* Content Box */}
        <div className="relative p-6 h-full flex flex-col justify-between items-start text-white min-h-[140px]">
          <div className="p-3 bg-white/10 rounded-xl backdrop-blur-md">
            <FaBookmark className="text-white text-lg" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold tracking-tight">{category.name}</h3>
            {category.description && (
              <p className="text-xs text-white/80 line-clamp-1 mt-1">{category.description}</p>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default CategoryCard;
