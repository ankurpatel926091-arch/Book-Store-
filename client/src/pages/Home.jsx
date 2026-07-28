import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import bookService from '../services/bookService';
import categoryService from '../services/categoryService';
import BookCard from '../components/BookCard';
import CategoryCard from '../components/CategoryCard';
import SearchBar from '../components/SearchBar';
import { BookListSkeleton } from '../components/Loader';
import { motion } from 'framer-motion';
import { FaArrowRight, FaShippingFast, FaShieldAlt, FaUndoAlt, FaHeadset } from 'react-icons/fa';

const Home = () => {
  const [latestBooks, setLatestBooks] = useState([]);
  const [featuredBooks, setFeaturedBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  useEffect(() => {
    const loadHomeData = async () => {
      setLoading(true);
      try {
        const latestData = await bookService.getBooks({ limit: 4, sort: 'newest' });
        setLatestBooks(latestData.books || []);

        const featuredData = await bookService.getBooks({ limit: 4, isFeatured: true });
        setFeaturedBooks(featuredData.books || []);

        const categoryData = await categoryService.getCategories();
        setCategories(categoryData.slice(0, 4) || []);
      } catch (error) {
        console.error('Failed to load home page content:', error);
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const handleSearch = (term) => {
    if (term) {
      navigate(`/books?search=${encodeURIComponent(term)}`);
    }
  };

  const featureBadges = [
    { icon: <FaShippingFast />, title: 'Free Shipping', desc: 'On orders over $50' },
    { icon: <FaShieldAlt />, title: 'Secure Payment', desc: 'Fully encrypted safety' },
    { icon: <FaUndoAlt />, title: 'Easy Returns', desc: '14-day hassle-free refund' },
    { icon: <FaHeadset />, title: '24/7 Support', desc: 'Dedicated service team' },
  ];

  return (
    <div className="space-y-16">
      <Helmet>
        <title>Paperback - Online Book Store</title>
        <meta name="description" content="Discover thousands of books, novels, academic references, and bestsellers from the world's most renowned publishers, all in one place." />
      </Helmet>
      {/* Hero Banner Section */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950 text-white py-20 px-6 sm:px-12 text-center md:text-left">
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl" />

        <div className="relative max-w-4xl mx-auto md:mx-0 z-10 flex flex-col gap-6">
          <motion.span
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-xs font-extrabold uppercase tracking-widest text-primary-400 bg-primary-950/40 border border-primary-900/50 w-max px-3.5 py-1.5 rounded-full mx-auto md:mx-0"
          >
            Welcome to Paperback Bookstore
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight"
          >
            Explore Worlds & <br />
            <span className="bg-gradient-to-r from-primary-400 to-indigo-400 bg-clip-text text-transparent">
              Collect Great Books
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-350 max-w-xl text-base leading-relaxed"
          >
            Discover thousands of books, novels, academic references, and bestsellers from the world's most renowned publishers, all in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-4"
          >
            <SearchBar onSearch={handleSearch} placeholder="Search by title, author, genre..." />
          </motion.div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {featureBadges.map((badge, idx) => (
          <div
            key={idx}
            className="p-5 bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col items-center text-center gap-2 shadow-sm"
          >
            <span className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-xl text-lg mb-1">
              {badge.icon}
            </span>
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{badge.title}</h4>
            <p className="text-xs text-slate-400">{badge.desc}</p>
          </div>
        ))}
      </section>

      {/* Category Grid Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Popular Categories</h2>
            <p className="text-xs text-slate-400 mt-1">Browse our rich library collections by genre</p>
          </div>
          <Link
            to="/categories"
            className="flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            All Genres <FaArrowRight size={9} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-[140px] bg-slate-100 dark:bg-slate-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center text-slate-450 py-8">No categories found.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <CategoryCard key={category._id} category={category} idx={index} />
            ))}
          </div>
        )}
      </section>

      {/* Featured Books Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Featured Books</h2>
            <p className="text-xs text-slate-400 mt-1">Curated selections chosen by our editor team</p>
          </div>
          <Link
            to="/books?isFeatured=true"
            className="flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            View All <FaArrowRight size={9} />
          </Link>
        </div>

        {loading ? (
          <BookListSkeleton count={4} />
        ) : featuredBooks.length === 0 ? (
          <div className="text-center text-slate-400 py-8 bg-slate-50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            No featured books at the moment. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* Latest Books Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Latest Arrivals</h2>
            <p className="text-xs text-slate-400 mt-1">Fresh publications added recently to our stock</p>
          </div>
          <Link
            to="/books"
            className="flex items-center gap-1.5 text-xs font-bold text-primary-600 dark:text-primary-400 hover:underline"
          >
            View All <FaArrowRight size={9} />
          </Link>
        </div>

        {loading ? (
          <BookListSkeleton count={4} />
        ) : latestBooks.length === 0 ? (
          <div className="text-center text-slate-400 py-8 bg-slate-50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            No books found.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {latestBooks.map((book) => (
              <BookCard key={book._id} book={book} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
