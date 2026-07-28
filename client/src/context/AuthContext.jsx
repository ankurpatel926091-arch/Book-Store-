import React, { createContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import cartService from '../services/cartService';
import toast from 'react-hot-toast';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('userInfo');
    if (storedUser) {
      try {
        setUserInfo(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem('userInfo');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      setUserInfo(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success(`Welcome back, ${data.name}!`);

      // Sync local cart to DB after successful login
      const localCart = localStorage.getItem('cartItems');
      if (localCart) {
        try {
          const items = JSON.parse(localCart);
          if (items && items.length > 0) {
            await cartService.syncCart(items);
            localStorage.removeItem('cartItems'); // clear local storage cart
          }
        } catch (e) {
          console.error('Failed to sync local cart during login', e);
        }
      }

      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const data = await authService.register(name, email, password);
      setUserInfo(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      toast.success('Registration successful! Welcome to the Book Store.');
      return data;
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authService.logout();
      setUserInfo(null);
      localStorage.removeItem('userInfo');
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback local cleanup
      setUserInfo(null);
      localStorage.removeItem('userInfo');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (formData) => {
    setLoading(true);
    try {
      const data = await authService.updateProfile(formData);
      // Keep token from previous state since profile update API doesn't return a new token
      const updatedUser = { ...userInfo, ...data };
      setUserInfo(updatedUser);
      localStorage.setItem('userInfo', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
      return updatedUser;
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      toast.error(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userInfo,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
