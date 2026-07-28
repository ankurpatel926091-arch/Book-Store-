import React, { useState, useEffect } from 'react';
import useAuth from '../hooks/useAuth';
import authService from '../services/authService';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { FaUserEdit, FaLock, FaCamera, FaHome } from 'react-icons/fa';

const Profile = () => {
  const { userInfo, updateProfile } = useAuth();
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Avatar Upload State
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const {
    register: regProfile,
    handleSubmit: handleProfileSubmit,
    setValue: setProfileValue,
    formState: { errors: profileErrors },
  } = useForm();

  const {
    register: regPassword,
    handleSubmit: handlePasswordSubmit,
    watch: watchPassword,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm();

  const newPasswordVal = watchPassword('newPassword');

  // Prepopulate form fields
  useEffect(() => {
    if (userInfo) {
      setProfileValue('name', userInfo.name);
      setProfileValue('email', userInfo.email);

      const addr = userInfo.shippingAddress || {};
      setProfileValue('street', addr.street || '');
      setProfileValue('city', addr.city || '');
      setProfileValue('state', addr.state || '');
      setProfileValue('zip', addr.zip || '');
      setProfileValue('country', addr.country || '');

      setImagePreview(userInfo.profileImage || '');
    }
  }, [userInfo, setProfileValue]);

  // Image Selection Preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Submit Profile Changes
  const onProfileSubmit = async (data) => {
    setUpdatingProfile(true);
    try {
      const formData = new FormData();
      formData.append('name', data.name);

      const shippingAddress = {
        street: data.street,
        city: data.city,
        state: data.state,
        zip: data.zip,
        country: data.country,
      };
      formData.append('shippingAddress', JSON.stringify(shippingAddress));

      if (imageFile) {
        formData.append('profileImage', imageFile);
      }

      await updateProfile(formData);
      setImageFile(null);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingProfile(false);
    }
  };

  // Submit Password Change
  const onPasswordSubmit = async (data) => {
    setUpdatingPassword(true);
    try {
      await authService.changePassword(data.currentPassword, data.newPassword);
      toast.success('Password updated successfully!');
      resetPasswordForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Side navigation control panel */}
      <div className="md:w-64 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Console Panel */}
      <main className="flex-grow space-y-8 bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6 lg:p-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            <FaUserEdit className="text-primary-500 text-xl" /> Account Settings
          </h1>
          <p className="text-xs text-slate-400 mt-1">Manage your public credentials, avatar and delivery addresses</p>
        </div>

        {/* Profile and Avatar Form */}
        <form onSubmit={handleProfileSubmit(onProfileSubmit)} className="space-y-6">
          {/* Avatar Upload Container */}
          <div className="flex items-center gap-6 p-5 bg-slate-50 dark:bg-slate-900/30 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="relative group w-20 h-20 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border-2 border-primary-500 shadow-md flex-shrink-0">
              <img
                src={imagePreview || `https://ui-avatars.com/api/?name=${encodeURIComponent(userInfo?.name || 'User')}&background=8b5cf6&color=fff`}
                alt="Profile Preview"
                className="w-full h-full object-cover"
              />
              <label
                htmlFor="avatar-input"
                className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity"
              >
                <FaCamera className="text-base" />
              </label>
              <input
                id="avatar-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">Profile Photo</h3>
              <p className="text-xs text-slate-450 mt-1">Select an avatar file under 5MB. Accepts PNG, JPG, and WEBP formats.</p>
            </div>
          </div>

          {/* Identity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Full Name</label>
              <input
                type="text"
                autoComplete="name"
                {...regProfile('name', { required: 'Name is required' })}
                className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 ${
                  profileErrors.name ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                }`}
              />
              {profileErrors.name && <span className="text-xs text-red-500 font-medium">{profileErrors.name.message}</span>}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Email Address (Read Only)</label>
              <input
                type="email"
                autoComplete="email"
                disabled
                {...regProfile('email')}
                className="w-full px-4 py-3 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-70"
              />
            </div>
          </div>

          {/* Shipping Address Sub-Form */}
          <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <FaHome className="text-slate-400" /> Default Shipping Address
            </h3>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Street Address</label>
                <input
                  type="text"
                  autoComplete="street-address"
                  placeholder="123 Main St, Apt 4"
                  {...regProfile('street')}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1 col-span-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">City</label>
                  <input
                    type="text"
                    autoComplete="address-level2"
                    {...regProfile('city')}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">State</label>
                  <input
                    type="text"
                    autoComplete="address-level1"
                    {...regProfile('state')}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">ZIP</label>
                  <input
                    type="text"
                    autoComplete="postal-code"
                    {...regProfile('zip')}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Country</label>
                <input
                  type="text"
                  autoComplete="country-name"
                  placeholder="India"
                  {...regProfile('country')}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={updatingProfile}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white font-semibold text-xs rounded-2xl shadow-md hover:shadow-primary-500/20 transition-all"
            >
              {updatingProfile ? 'Saving changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>

        {/* Change Password Section */}
        <div className="space-y-6 pt-8 border-t border-slate-100 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <FaLock className="text-slate-400" /> Change Security Password
            </h3>
            <p className="text-xs text-slate-400 mt-1">Make sure you choose a password at least 6 characters long</p>
          </div>

          <form onSubmit={handlePasswordSubmit(onPasswordSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Current Password</label>
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Enter current password"
                  {...regPassword('currentPassword', { required: 'Current password is required' })}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 ${
                    passwordErrors.currentPassword ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {passwordErrors.currentPassword && (
                  <span className="text-xs text-red-500 font-medium">{passwordErrors.currentPassword.message}</span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">New Password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Min. 6 characters"
                  {...regPassword('newPassword', {
                    required: 'New password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 ${
                    passwordErrors.newPassword ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {passwordErrors.newPassword && (
                  <span className="text-xs text-red-500 font-medium">{passwordErrors.newPassword.message}</span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">Confirm New Password</label>
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  {...regPassword('confirmNewPassword', {
                    required: 'Please confirm your password',
                    validate: (val) => val === newPasswordVal || 'Passwords do not match',
                  })}
                  className={`w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border rounded-2xl text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:border-primary-500 ${
                    passwordErrors.confirmNewPassword ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'
                  }`}
                />
                {passwordErrors.confirmNewPassword && (
                  <span className="text-xs text-red-500 font-medium">{passwordErrors.confirmNewPassword.message}</span>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={updatingPassword}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 disabled:opacity-50 text-white font-semibold text-xs rounded-2xl shadow-sm transition-all"
              >
                {updatingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};

export default Profile;
