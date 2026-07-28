import React, { useState, useEffect } from 'react';
import orderService from '../services/orderService';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { FaShippingFast } from 'react-icons/fa';

const statusOptions = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

const statusColors = {
  Processing: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
  Shipped: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400',
  Delivered: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
  Cancelled: 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await orderService.getOrders();
      setOrders(data || []);
    } catch (err) {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId);
    try {
      const updated = await orderService.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      toast.success(`Order status updated to ${newStatus}`);
    } catch (err) {
      toast.error('Failed to update order status');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
          <FaShippingFast className="text-primary-500" /> Manage Orders
        </h1>
        <p className="text-xs text-slate-400 mt-1">{orders.length} total orders in the system</p>
      </div>

      {loading ? (
        <div className="h-40 flex items-center justify-center"><Loader size="lg" /></div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 dark:bg-slate-900/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-400">No orders placed yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-100 dark:border-slate-800">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Order ID</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Customer</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Total</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Payment</th>
                <th className="text-left px-4 py-3 text-slate-400 font-bold uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/20 transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-slate-500 dark:text-slate-400">#{order._id.substring(0, 8)}...</span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{order.user?.name || 'Unknown'}</p>
                      <p className="text-slate-400 text-[10px]">{order.user?.email}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-slate-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-bold text-slate-800 dark:text-slate-200">${order.totalPrice.toFixed(2)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${order.isPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      {order.isPaid ? 'Paid' : 'Unpaid'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {updating === order._id ? (
                      <span className="text-slate-400 text-[10px] italic">Updating...</span>
                    ) : (
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${statusColors[order.status]}`}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
