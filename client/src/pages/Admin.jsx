import React, { useState, useEffect } from 'react';
import adminService from '../services/adminService';
import Loader from '../components/Loader';
import { Link } from 'react-router-dom';
import { FaUsers, FaBook, FaShoppingBag, FaDollarSign, FaArrowRight, FaReceipt } from 'react-icons/fa';

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await adminService.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to load admin stats', err);
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  if (loading) {
    return (
      <div className="h-40 flex items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  const widgets = [
    { label: 'Total Revenue', value: `$${stats?.totalSales?.toFixed(2) || '0.00'}`, icon: <FaDollarSign />, color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400' },
    { label: 'Registered Users', value: stats?.totalUsers || 0, icon: <FaUsers />, color: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400' },
    { label: 'Total Books', value: stats?.totalBooks || 0, icon: <FaBook />, color: 'bg-violet-50 text-violet-600 dark:bg-violet-950/20 dark:text-violet-400' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: <FaShoppingBag />, color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400' },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">Administrative Console</h1>
        <p className="text-xs text-slate-450 mt-1">Review system analytics and inventory stats</p>
      </div>

      {/* Widgets Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {widgets.map((w, idx) => (
          <div
            key={idx}
            className="p-5 bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center gap-4"
          >
            <span className={`p-3 rounded-xl text-lg ${w.color}`}>{w.icon}</span>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">{w.label}</span>
              <span className="text-base font-black text-slate-800 dark:text-slate-100">{w.value}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Analytics breakdown & Recent orders table */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Simple Graphic Bar Layout */}
        <div className="lg:col-span-1 p-6 bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
          <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Sales Trajectory</h3>
          {stats?.salesTrend?.length > 0 ? (
            <div className="space-y-3.5 pt-2">
              {stats.salesTrend.map((item, idx) => {
                const maxVal = Math.max(...stats.salesTrend.map((i) => i.revenue)) || 1;
                const fillPercent = Math.round((item.revenue / maxVal) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span className="text-slate-500">{item.month}</span>
                      <span className="text-slate-800 dark:text-slate-200">${item.revenue.toFixed(0)}</span>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-primary-500" style={{ width: `${fillPercent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic py-6 text-center">No sales history yet.</p>
          )}
        </div>

        {/* Recent Orders List */}
        <div className="lg:col-span-2 p-6 bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-slate-200/20">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Recent System Orders</h3>
            <Link to="/admin/orders" className="text-xs text-primary-650 hover:underline flex items-center gap-1">
              Manage Orders <FaArrowRight size={8} />
            </Link>
          </div>

          {!stats?.recentOrders || stats.recentOrders.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-6 text-center">No system orders recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {stats.recentOrders.map((ord) => (
                <div key={ord._id} className="flex justify-between items-center py-3 text-xs gap-4">
                  <div className="flex items-center gap-2">
                    <FaReceipt className="text-slate-400" />
                    <div>
                      <span className="font-bold text-slate-800 dark:text-slate-200">Customer: {ord.user?.name || 'Guest'}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">ID: #{ord._id.substring(0, 8)}...</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="font-extrabold text-slate-805 dark:text-slate-200">${ord.totalPrice.toFixed(2)}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">{ord.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Admin;
