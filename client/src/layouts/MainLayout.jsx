import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const MainLayout = () => {
  return (
    <div className="app-background flex flex-col min-h-screen transition-colors duration-300">
      {/* Animated Background Elements */}
      <div className="bg-orb-secondary" />
      <div className="bg-grid-pattern" />

      {/* Navigation Header */}
      <div className="relative z-10">
        <Navbar />
      </div>

      {/* Primary Page Content */}
      <main className="relative z-10 flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Navigation Footer */}
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
};

export default MainLayout;
