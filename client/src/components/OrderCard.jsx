import React from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaReceipt, FaTruck } from 'react-icons/fa';

const OrderCard = ({ order }) => {
  // Format Date
  const date = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  // Status badge style mapping
  const badgeStyles = {
    Processing: 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400',
    Shipped: 'bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400',
    Delivered: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400',
    Cancelled: 'bg-red-50 text-red-600 dark:bg-red-950/20 dark:text-red-400',
  };

  const statusBadge = (
    <span
      className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full shadow-sm ${
        badgeStyles[order.status] || 'bg-slate-50 text-slate-600'
      }`}
    >
      {order.status}
    </span>
  );

  const totalItems = order.orderItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-5 hover:border-primary-100 dark:hover:border-primary-900/50 transition-colors">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Basic Header Info */}
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200">
            <FaReceipt className="text-xs text-slate-400" />
            <span className="text-xs font-bold font-mono text-slate-500">ID: #{order._id.substring(0, 8)}...</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <FaCalendarAlt size={10} />
            <span>Ordered on {date}</span>
          </div>
        </div>

        {/* Status Badge */}
        <div>{statusBadge}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-5 pt-4 border-t border-slate-50 dark:border-slate-800">
        <div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Items</span>
          <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">{totalItems} {totalItems === 1 ? 'Book' : 'Books'}</span>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Grand Total</span>
          <span className="text-sm font-extrabold text-primary-600 dark:text-primary-400">${order.totalPrice.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex justify-end mt-4">
        <Link
          to={`/orders/${order._id}`}
          className="flex items-center gap-1.5 px-4 py-2 border border-slate-200 dark:border-slate-700 hover:border-primary-600 dark:hover:border-primary-400 text-slate-600 dark:text-slate-350 hover:text-primary-600 dark:hover:text-primary-400 font-semibold text-xs rounded-xl transition-colors bg-slate-50/50 dark:bg-slate-900/10"
        >
          <FaTruck size={10} />
          Track Order
        </Link>
      </div>
    </div>
  );
};

export default OrderCard;
