import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import bookService from '../services/bookService';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash, FaStar } from 'react-icons/fa';

const AdminBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);
  const [deleting, setDeleting] = useState(null);

  const loadBooks = async (p = 1) => {
    setLoading(true);
    try {
      const data = await bookService.getBooks({ page: p, limit: 10 });
      setBooks(data.books || []);
      setPages(data.pages || 1);
      setTotalBooks(data.totalBooks || 0);
    } catch (err) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks(page);
  }, [page]);

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;
    setDeleting(id);
    try {
      await bookService.deleteBook(id);
      toast.success(`"${title}" deleted successfully`);
      loadBooks(page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete book');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Manage Books</h1>
          <p className="text-xs text-slate-400 mt-1">{totalBooks} total books in catalog</p>
        </div>
        <Link
          to="/admin/books/add"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold shadow-md transition-all"
        >
          <FaPlus /> Add New Book
        </Link>
      </div>

      {/* Books Table */}
      {loading ? (
        <div className="h-40 flex items-center justify-center">
          <Loader size="lg" />
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-400">No books found. Add your first book!</p>
          <Link
            to="/admin/books/add"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-primary-600 text-white rounded-xl text-xs font-semibold"
          >
            <FaPlus /> Add Book
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Book</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Price</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider hidden sm:table-cell">Stock</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider hidden lg:table-cell">Rating</th>
                <th className="text-right px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {books.map((book) => (
                <tr
                  key={book._id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-900/20 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={book.coverImage || 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?q=80&w=100'}
                        alt={book.title}
                        className="w-8 h-10 object-contain rounded bg-slate-50 border border-slate-100 dark:border-slate-800"
                      />
                      <div>
                        <p className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[180px]">{book.title}</p>
                        <p className="text-slate-400 text-[10px]">{book.author}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="text-slate-600 dark:text-slate-300">{book.category?.name || '—'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">${book.discountPrice > 0 ? book.discountPrice.toFixed(2) : book.price.toFixed(2)}</span>
                      {book.discountPrice > 0 && (
                        <span className="text-slate-400 line-through ml-1">${book.price.toFixed(2)}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      book.stock === 0
                        ? 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400'
                        : book.stock < 5
                        ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400'
                        : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400'
                    }`}>
                      {book.stock === 0 ? 'Out of stock' : `${book.stock} units`}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="flex items-center gap-1 text-amber-500 font-bold">
                      <FaStar size={10} /> {book.ratings.toFixed(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/books/edit/${book._id}`}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-primary-50 dark:bg-slate-800 dark:hover:bg-primary-950/20 text-slate-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                        title="Edit Book"
                      >
                        <FaEdit size={11} />
                      </Link>
                      <button
                        onClick={() => handleDelete(book._id, book.title)}
                        disabled={deleting === book._id}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-red-50 dark:bg-slate-800 dark:hover:bg-red-950/20 text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-colors disabled:opacity-50"
                        title="Delete Book"
                      >
                        <FaTrash size={11} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          {Array.from({ length: pages }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => setPage(idx + 1)}
              className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                page === idx + 1
                  ? 'bg-primary-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBooks;
