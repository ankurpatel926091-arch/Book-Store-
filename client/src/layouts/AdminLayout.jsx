import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Sidebar from '../components/Sidebar';

const AdminLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      {/* Navigation Header */}
      <Navbar />

      {/* Main Admin Content Area */}
      <div className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Side navigation control panel */}
          <div className="md:w-64 flex-shrink-0">
            <Sidebar />
          </div>

          {/* Main administrative views */}
          <main className="flex-grow bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6 overflow-hidden">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Navigation Footer */}
      <Footer />
    </div>
  );
};

export default AdminLayout;
