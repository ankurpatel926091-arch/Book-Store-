import React from 'react';

export const Loader = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizes[size]} animate-spin rounded-full border-primary-500 border-t-transparent`}
        role="status"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
};

export const BookCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-slate-800/50 backdrop-blur-md rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-700/50 p-4 animate-pulse">
      {/* Cover Image Placeholder */}
      <div className="w-full aspect-[3/4] bg-slate-200 dark:bg-slate-700 rounded-xl mb-4" />
      {/* Category Badge Placeholder */}
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-3" />
      {/* Title Placeholder */}
      <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2" />
      {/* Author Placeholder */}
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-4" />
      {/* Rating & Price row placeholder */}
      <div className="flex justify-between items-center pt-2 border-t border-slate-50 dark:border-slate-800">
        <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-8 rounded-full" />
      </div>
    </div>
  );
};

export const BookListSkeleton = ({ count = 4 }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <BookCardSkeleton key={idx} />
      ))}
    </div>
  );
};

export const BookDetailSkeleton = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 animate-pulse">
      {/* Image Panel */}
      <div className="bg-slate-200 dark:bg-slate-700 rounded-2xl aspect-[3/4] w-full max-w-md mx-auto" />
      {/* Info Panel */}
      <div className="space-y-6">
        <div className="space-y-2">
          <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
        </div>
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4" />
        <div className="h-24 bg-slate-200 dark:bg-slate-700 rounded w-full" />
        <div className="grid grid-cols-2 gap-4">
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      </div>
    </div>
  );
};

export default Loader;
