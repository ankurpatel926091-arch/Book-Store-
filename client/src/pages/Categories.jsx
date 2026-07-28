import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import categoryService from '../services/categoryService';
import CategoryCard from '../components/CategoryCard';
import Loader from '../components/Loader';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        setCategories(data || []);
      } catch (err) {
        console.error('Failed to load categories', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="space-y-8">
      <Helmet>
        <title>All Categories | Paperback</title>
        <meta name="description" content="Browse books by category. Find romance, sci-fi, academic references, fiction, non-fiction and more." />
      </Helmet>
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Browse by Genres
        </h1>
        <p className="text-sm text-slate-505 dark:text-slate-400 max-w-md mx-auto">
          Choose a category to find specialized books matching your specific interests.
        </p>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader size="lg" />
        </div>
      ) : categories.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6">
          <h3 className="text-lg font-bold text-slate-805 dark:text-slate-250">No Genres Available</h3>
          <p className="text-sm text-slate-400 mt-2">Genres will show up here once configured.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category, index) => (
            <CategoryCard key={category._id} category={category} idx={index} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Categories;
