import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import authService from '../services/authService';
import toast from 'react-hot-toast';
import { FaEnvelope, FaLock, FaBook } from 'react-icons/fa';

const ForgotPassword = () => {
  const { token } = useParams(); // Will exist on /reset-password/:token
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const passwordVal = watch('password');

  // Submit handler for requesting link
  const onRequestLink = async (data) => {
    setSubmitting(true);
    try {
      await authService.forgotPassword(data.email);
      setEmailSent(true);
      toast.success('Password reset link sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to request reset link');
    } finally {
      setSubmitting(false);
    }
  };

  // Submit handler for resetting password
  const onResetPassword = async (data) => {
    setSubmitting(true);
    try {
      await authService.resetPassword(token, data.password);
      toast.success('Password updated successfully! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Token is invalid or has expired');
    } finally {
      setSubmitting(false);
    }
  };

  // Render requesting email form
  const renderRequestForm = () => (
    <div className="max-w-md w-full bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-150 dark:border-slate-700/50 p-8 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 text-2xl font-black bg-gradient-to-r from-primary-600 to-indigo-500 bg-clip-text text-transparent">
          <FaBook className="text-primary-600 dark:text-primary-400" />
          Paperback
        </Link>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Forgot Password</h2>
        <p className="text-xs text-slate-400">Enter email and we will send a password reset URL</p>
      </div>

      {emailSent ? (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-semibold text-center leading-relaxed">
          📥 Password reset link has been dispatched to your email inbox! Please inspect spam folders if it does not arrive within a few minutes.
          <Link to="/login" className="block mt-4 text-primary-600 dark:text-primary-400 hover:underline font-bold">
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onRequestLink)} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
                <FaEnvelope />
              </div>
              <input
                type="email"
                placeholder="you@example.com"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
                    message: 'Please enter a valid email address',
                  },
                })}
                className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                  errors.email ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700'
                }`}
              />
            </div>
            {errors.email && <span className="text-xs text-red-500 font-medium">{errors.email.message}</span>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-2xl text-sm font-semibold transition-all shadow-md"
          >
            {submitting ? 'Sending...' : 'Request Link'}
          </button>
        </form>
      )}

      <div className="text-center text-xs text-slate-500">
        Remember your password?{' '}
        <Link to="/login" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">
          Login
        </Link>
      </div>
    </div>
  );

  // Render password reset form
  const renderResetForm = () => (
    <div className="max-w-md w-full bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-3xl border border-slate-150 dark:border-slate-700/50 p-8 shadow-xl space-y-6">
      <div className="text-center space-y-2">
        <Link to="/" className="inline-flex items-center gap-2 text-2xl font-black bg-gradient-to-r from-primary-600 to-indigo-500 bg-clip-text text-transparent">
          <FaBook className="text-primary-600 dark:text-primary-400" />
          Paperback
        </Link>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">Reset Password</h2>
        <p className="text-xs text-slate-400">Establish a new password for your account</p>
      </div>

      <form onSubmit={handleSubmit(onResetPassword)} className="space-y-4">
        {/* Password field */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">New Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
              <FaLock />
            </div>
            <input
              type="password"
              placeholder="••••••••"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
              className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.password ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700'
              }`}
            />
          </div>
          {errors.password && <span className="text-xs text-red-500 font-medium">{errors.password.message}</span>}
        </div>

        {/* Confirm Password field */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-450 uppercase tracking-wider block">Confirm New Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 text-sm">
              <FaLock />
            </div>
            <input
              type="password"
              placeholder="••••••••"
              {...register('confirmPassword', {
                required: 'Please confirm your password',
                validate: (val) => val === passwordVal || 'Passwords do not match',
              })}
              className={`w-full pl-10 pr-4 py-3 bg-slate-50 dark:bg-slate-900 border text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent ${
                errors.confirmPassword ? 'border-red-500 focus:ring-red-500' : 'border-slate-200 dark:border-slate-700'
              }`}
            />
          </div>
          {errors.confirmPassword && (
            <span className="text-xs text-red-500 font-medium">{errors.confirmPassword.message}</span>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-2xl text-sm font-semibold transition-all shadow-md"
        >
          {submitting ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-6 px-4">
      {token ? renderResetForm() : renderRequestForm()}
    </div>
  );
};

export default ForgotPassword;
