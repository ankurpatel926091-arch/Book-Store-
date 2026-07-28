import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import bookService from '../services/bookService';
import categoryService from '../services/categoryService';
import BookCard from '../components/BookCard';
import SearchBar from '../components/SearchBar';
import Pagination from '../components/Pagination';
import { BookListSkeleton } from '../components/Loader';
import { FaFilter, FaSlidersH, FaTimes } from 'react-icons/fa';

const Books = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);

  // Read URL query params
  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  // Local UI filters
  const [localCategory, setLocalCategory] = useState(category);
  const [localSort, setLocalSort] = useState(sort);
  const [localMinPrice, setLocalMinPrice] = useState(minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(maxPrice);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Load Categories on init
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        setCategories(data || []);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    loadCategories();
  }, []);

  // Fetch Books whenever search parameters change
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      try {
        const query = {
          page,
          search,
          category,
          sort,
          minPrice,
          maxPrice,
          limit: 8,
        };
        const data = await bookService.getBooks(query);
        setBooks(data.books || []);
        setPages(data.pages || 1);
        setTotalBooks(data.totalBooks || 0);
      } catch (err) {
        console.error('Failed to fetch books', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [page, search, category, sort, minPrice, maxPrice]);

  // Sync local filters with search params on reset or load
  useEffect(() => {
    setLocalCategory(category);
    setLocalSort(sort);
    setLocalMinPrice(minPrice);
    setLocalMaxPrice(maxPrice);
  }, [category, sort, minPrice, maxPrice]);

  // Apply filters
  const applyFilters = () => {
    const newParams = {};
    if (search) newParams.search = search;
    if (localCategory) newParams.category = localCategory;
    if (localSort) newParams.sort = localSort;
    if (localMinPrice) newParams.minPrice = localMinPrice;
    if (localMaxPrice) newParams.maxPrice = localMaxPrice;
    newParams.page = 1; // Reset to page 1 on filter update
    setSearchParams(newParams);
    setShowFiltersMobile(false);
  };

  // Reset all filters
  const resetFilters = () => {
    setSearchParams({});
    setLocalCategory('');
    setLocalSort('newest');
    setLocalMinPrice('');
    setLocalMaxPrice('');
    setShowFiltersMobile(false);
  };

  const handlePageChange = (pageNum) => {
    const params = Object.fromEntries(searchParams);
    params.page = pageNum;
    setSearchParams(params);
  };

  const handleSearchSubmit = (term) => {
    const params = Object.fromEntries(searchParams);
    if (term) {
      params.search = term;
    } else {
      delete params.search;
    }
    params.page = 1;
    setSearchParams(params);
  };

  return (
    <div className="space-y-8">
      <Helmet>
        <title>Books Catalog | Paperback</title>
        <meta name="description" content="Browse our rich book catalog. Filter by genre, price point, or search to find your next great read." />
      </Helmet>
      {/* Header Info */}
      <div className="text-center space-y-4">
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
          Browse Book Catalog
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
          Filter by genre, price point, or search our catalogue to find your next great read.
        </p>
        <SearchBar onSearch={handleSearchSubmit} initialValue={search} />
      </div>

      {/* Main Grid: Filters + Catalog */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Toggle Filters Button Mobile */}
        <button
          onClick={() => setShowFiltersMobile(true)}
          className="lg:hidden w-full flex items-center justify-center gap-2 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-sm"
        >
          <FaSlidersH /> Filters & Sort ({totalBooks} items)
        </button>

        {/* Sidebar Filters Desktop & Mobile Drawer */}
        <aside
          className={`w-full lg:w-64 bg-white dark:bg-slate-800/40 backdrop-blur-md border border-slate-200/50 dark:border-slate-700/50 rounded-2xl p-5 space-y-6 shadow-sm flex-shrink-0 lg:block ${
            showFiltersMobile ? 'fixed inset-0 z-50 overflow-y-auto bg-white dark:bg-slate-900 p-6' : 'hidden'
          }`}
        >
          {/* Close button for mobile filters */}
          <div className="flex justify-between items-center lg:hidden pb-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">Filters</h3>
            <button onClick={() => setShowFiltersMobile(false)} className="p-2 text-slate-500 hover:text-slate-700">
              <FaTimes />
            </button>
          </div>

          {/* Sort Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">Sort By</label>
            <select
              value={localSort}
              onChange={(e) => setLocalSort(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-sm text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2.5 focus:outline-none focus:border-primary-500"
            >
              <option value="newest">Newest Releases</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">Category</label>
            <select
              value={localCategory}
              onChange={(e) => setLocalCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-sm text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2.5 focus:outline-none focus:border-primary-500"
            >
              <option value="">All Genres</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range Filter */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">Price Range ($)</label>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={localMinPrice}
                onChange={(e) => setLocalMinPrice(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-sm text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:border-primary-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={localMaxPrice}
                onChange={(e) => setLocalMaxPrice(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-sm text-slate-800 dark:text-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          {/* Filter action buttons */}
          <div className="flex flex-col gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={applyFilters}
              className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-md hover:shadow-primary-500/20 transition-all text-center"
            >
              Apply Filters
            </button>
            <button
              onClick={resetFilters}
              className="w-full py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-xl text-xs font-semibold transition-colors text-center"
            >
              Reset Filters
            </button>
          </div>
        </aside>

        {/* Book Catalog Grid */}
        <div className="flex-grow w-full space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
            <span>Found {totalBooks} books</span>
            {search && <span>Search for "{search}"</span>}
          </div>

          {loading ? (
            <BookListSkeleton count={8} />
          ) : books.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-850 rounded-3xl p-6">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-250">No books found</h3>
              <p className="text-sm text-slate-400 mt-2">Try relaxing your search terms or filters.</p>
              <button
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl transition-all shadow-sm"
              >
                Reset Catalog
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {books.map((book) => (
                  <BookCard key={book._id} book={book} />
                ))}
              </div>
              <Pagination page={page} pages={pages} onPageChange={handlePageChange} />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Books;
