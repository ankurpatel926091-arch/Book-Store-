import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import bookService from '../services/bookService';
import categoryService from '../services/categoryService';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { FaArrowLeft, FaImage } from 'react-icons/fa';

const EditBook = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [book, setBook] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  useEffect(() => {
    const load = async () => {
      try {
        const [bookData, cats] = await Promise.all([
          bookService.getBookById(id),
          categoryService.getCategories(),
        ]);
        setBook(bookData);
        setCategories(cats);
        setCoverPreview(bookData.coverImage || '');

        // Pre-fill form
        setValue('title', bookData.title);
        setValue('author', bookData.author);
        setValue('category', bookData.category?._id || bookData.category);
        setValue('price', bookData.price);
        setValue('discountPrice', bookData.discountPrice || 0);
        setValue('stock', bookData.stock);
        setValue('ISBN', bookData.ISBN);
        setValue('language', bookData.language);
        setValue('publisher', bookData.publisher);
        setValue('publicationDate', bookData.publicationDate?.substring(0, 10));
        setValue('description', bookData.description);
        setValue('isFeatured', bookData.isFeatured);
        setValue('isPopular', bookData.isPopular);
        setValue('isBestseller', bookData.isBestseller);
      } catch (err) {
        toast.error('Failed to load book data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, setValue]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverFile(file);
      setCoverPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => formData.append(key, val));
      if (coverFile) formData.append('coverImage', coverFile);

      await bookService.updateBook(id, formData);
      toast.success('Book updated successfully!');
      navigate('/admin/books');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update book');
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
      hasError ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
    }`;

  if (loading) return <div className="h-40 flex items-center justify-center"><Loader size="lg" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/admin/books" className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
          <FaArrowLeft size={12} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Edit Book</h1>
          <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{book?.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Cover Image */}
        <div className="space-y-4">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider">Book Cover</label>
          <div className="aspect-[3/4] bg-slate-50 dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center overflow-hidden relative">
            {coverPreview ? (
              <img src={coverPreview} alt="Cover Preview" className="w-full h-full object-contain" />
            ) : (
              <div className="text-center p-6 space-y-2">
                <FaImage className="text-3xl text-slate-300 dark:text-slate-700 mx-auto" />
                <p className="text-xs text-slate-400">Click to change cover image</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handleImageChange} className="absolute inset-0 opacity-0 cursor-pointer" />
          </div>
          <div className="space-y-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" {...register('isFeatured')} className="accent-primary-600" />
              Featured Book
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" {...register('isPopular')} className="accent-primary-600" />
              Popular Book
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" {...register('isBestseller')} className="accent-primary-600" />
              Bestseller
            </label>
          </div>
        </div>

        {/* Form Fields */}
        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Title *</label>
              <input type="text" {...register('title', { required: true })} className={inputClass(errors.title)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Author *</label>
              <input type="text" {...register('author', { required: true })} className={inputClass(errors.author)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Category *</label>
              <select {...register('category', { required: true })} className={inputClass(errors.category)}>
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">ISBN *</label>
              <input type="text" {...register('ISBN', { required: true })} className={inputClass(errors.ISBN)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Regular Price ($) *</label>
              <input type="number" step="0.01" min="0" {...register('price', { required: true })} className={inputClass(errors.price)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Discount Price ($)</label>
              <input type="number" step="0.01" min="0" {...register('discountPrice')} className={inputClass(false)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Stock Qty *</label>
              <input type="number" min="0" {...register('stock', { required: true })} className={inputClass(errors.stock)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Language</label>
              <input type="text" {...register('language')} className={inputClass(false)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Publisher *</label>
              <input type="text" {...register('publisher', { required: true })} className={inputClass(errors.publisher)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Publication Date *</label>
              <input type="date" {...register('publicationDate', { required: true })} className={inputClass(errors.publicationDate)} />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Description *</label>
            <textarea rows={5} {...register('description', { required: true })} className={inputClass(errors.description) + ' resize-none'} />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/admin/books" className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-md transition-all">
              {submitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditBook;
