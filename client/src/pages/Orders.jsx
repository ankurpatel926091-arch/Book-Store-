import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import orderService from '../services/orderService';
import OrderCard from '../components/OrderCard';
import Sidebar from '../components/Sidebar';
import Loader from '../components/Loader';
import { AuthContext } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  FaShoppingBag,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaCashRegister,
  FaCreditCard,
  FaCheckCircle,
  FaHourglassHalf,
  FaArrowLeft,
} from 'react-icons/fa';
import { jsPDF } from "jspdf";
import "jspdf-autotable";

const Orders = () => {
  const { id } = useParams(); // URL parameter for order detail (/orders/:id)
  const { userInfo } = useContext(AuthContext);

  const [orders, setOrders] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  // Fetch Order list OR Single Order detail
  useEffect(() => {
    const loadOrdersData = async () => {
      setLoading(true);
      try {
        if (id) {
          // Fetch single order details
          const detail = await orderService.getOrderById(id);
          setOrder(detail);
        } else {
          // Fetch order list
          const list = await orderService.getMyOrders();
          setOrders(list || []);
        }
      } catch (err) {
        console.error('Failed to load orders information', err);
        toast.error(id ? 'Failed to load receipt details' : 'Failed to load order history');
      } finally {
        setLoading(false);
      }
    };

    loadOrdersData();
  }, [id]);

  // Mock Payment Processor for Credit Card
  const handlePayment = async () => {
    setPaying(true);
    try {
      const mockResult = {
        id: `mock_pay_${Date.now()}`,
        status: 'COMPLETED',
        update_time: new Date().toISOString(),
        email_address: userInfo.email,
      };

      const updated = await orderService.payOrder(order._id, mockResult);
      setOrder(updated);
      toast.success('Mock payment succeeded!');
    } catch (err) {
      toast.error('Payment simulation failed');
    } finally {
      setPaying(false);
    }
  };

  const generateInvoice = () => {
    if (!order) return;
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text("INVOICE", 14, 22);
    
    doc.setFontSize(10);
    doc.text(`Order ID: ${order._id}`, 14, 30);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 14, 36);
    
    // Company Info
    doc.text("Paperback Book Store", 140, 22);
    doc.text("support@paperback.com", 140, 28);
    
    // Bill To
    doc.setFontSize(12);
    doc.text("Bill To:", 14, 50);
    doc.setFontSize(10);
    doc.text(`${order.user?.name}`, 14, 56);
    doc.text(`${order.user?.email}`, 14, 62);
    doc.text(`${order.shippingAddress?.street}`, 14, 68);
    doc.text(`${order.shippingAddress?.city}, ${order.shippingAddress?.state} ${order.shippingAddress?.zip}`, 14, 74);
    
    // Items Table
    const tableColumn = ["Item", "Quantity", "Price", "Total"];
    const tableRows = [];
    
    order.orderItems.forEach(item => {
      const itemData = [
        item.title,
        item.quantity,
        `$${item.price.toFixed(2)}`,
        `$${(item.quantity * item.price).toFixed(2)}`
      ];
      tableRows.push(itemData);
    });
    
    doc.autoTable({
      startY: 85,
      head: [tableColumn],
      body: tableRows,
      theme: 'striped',
      headStyles: { fillColor: [139, 92, 246] }
    });
    
    // Summary
    const finalY = doc.lastAutoTable.finalY || 85;
    doc.text(`Subtotal: $${order.itemsPrice.toFixed(2)}`, 140, finalY + 10);
    if(order.discountApplied > 0) doc.text(`Discount: -$${order.discountApplied.toFixed(2)}`, 140, finalY + 16);
    doc.text(`Tax (5%): $${order.taxPrice.toFixed(2)}`, 140, finalY + 22);
    doc.text(`Shipping: $${order.shippingPrice.toFixed(2)}`, 140, finalY + 28);
    
    doc.setFontSize(12);
    doc.text(`Total Paid: $${order.totalPrice.toFixed(2)}`, 140, finalY + 38);
    
    doc.save(`invoice_${order._id}.pdf`);
  };

  // 1. RENDER SINGLE ORDER RECEIPT DETAIL VIEW
  const renderOrderDetail = () => {
    if (!order) {
      return (
        <div className="text-center py-10 bg-white dark:bg-slate-800/20 border border-slate-200/50 rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">Order Not Found</h3>
          <Link to="/orders" className="text-xs text-primary-600 dark:text-primary-400 font-bold block mt-3">
            Return to Orders
          </Link>
        </div>
      );
    }

    const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const subtotal = order.itemsPrice;
    const tax = order.taxPrice;
    const shipping = order.shippingPrice;
    const discount = order.discountApplied || 0;
    const total = order.totalPrice;

    // Status mapping
    const statusIcons = {
      Processing: <FaHourglassHalf className="text-blue-500" />,
      Shipped: <FaTruck className="text-amber-500 animate-bounce" />,
      Delivered: <FaCheckCircle className="text-emerald-500" />,
      Cancelled: <FaCheckCircle className="text-red-500" />,
    };

    return (
      <div className="space-y-6">
        {/* Detail Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <Link to="/orders" className="text-xs font-bold text-slate-400 hover:text-slate-600 flex items-center gap-1.5 mb-2">
              <FaArrowLeft size={10} /> Back to History
            </Link>
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">Order ID: #{order._id}</h2>
            <span className="text-xs text-slate-400 flex items-center gap-1.5 mt-1">
              <FaCalendarAlt size={10} /> Placed on {orderDate}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <button
              onClick={generateInvoice}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-sm"
            >
              Download Invoice
            </button>
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              {statusIcons[order.status] || <FaHourglassHalf />}
              <span>Status: {order.status}</span>
            </div>
          </div>
        </div>

        {/* Tracking Details Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Shipping Address panel */}
          <div className="bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <FaMapMarkerAlt /> Shipping Address
            </h3>
            <div className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              <p className="font-semibold text-slate-800 dark:text-slate-100">{order.user?.name}</p>
              <p className="text-slate-400">{order.user?.email}</p>
              <div className="mt-2 border-t border-slate-200/30 pt-2 space-y-0.5">
                <p>{order.shippingAddress.street}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zip}
                </p>
                <p className="font-bold mt-1 text-slate-500">{order.shippingAddress.country}</p>
              </div>
            </div>
          </div>

          {/* Payment panel */}
          <div className="bg-slate-50/50 dark:bg-slate-900/10 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <FaCreditCard /> Payment Details
            </h3>
            <div className="text-xs space-y-2 text-slate-700 dark:text-slate-350">
              <p className="font-semibold text-slate-800 dark:text-slate-100">Method: {order.paymentMethod}</p>

              {order.isPaid ? (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl font-bold flex items-center gap-2">
                  <FaCheckCircle /> Paid on {new Date(order.paidAt).toLocaleDateString()}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="p-2.5 bg-red-50 dark:bg-red-950/20 text-red-650 dark:text-red-400 rounded-xl font-bold flex items-center gap-2">
                    <FaHourglassHalf /> Pending Payment
                  </div>
                  {/* Payment mockup trigger button */}
                  {order.paymentMethod === 'Credit Card' && (
                    <button
                      onClick={handlePayment}
                      disabled={paying}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all text-center block"
                    >
                      {paying ? 'Processing Mock Payment...' : 'Simulate Payment'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Invoice items list table */}
        <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden">
          <div className="bg-slate-50 dark:bg-slate-900/60 p-4 border-b border-slate-105 dark:border-slate-805 text-xs text-slate-400 font-bold uppercase tracking-wider">
            Order Items
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {order.orderItems.map((item) => (
              <div key={item._id} className="flex justify-between items-center p-4 gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-10 h-14 object-contain rounded bg-slate-50"
                  />
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-100">{item.title}</h4>
                    <span className="text-slate-400">Qty: {item.quantity} × ${item.price.toFixed(2)}</span>
                  </div>
                </div>
                <span className="font-extrabold text-slate-805 dark:text-slate-200">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Financial calculation billing list */}
        <div className="flex justify-end pt-2">
          <div className="w-full sm:w-64 bg-slate-50 dark:bg-slate-900/25 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-2">
            <div className="flex justify-between text-slate-650 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">${subtotal.toFixed(2)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                <span>Discount</span>
                <span className="font-semibold">-${discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-650 dark:text-slate-400">
              <span>Taxes (5%)</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-650 dark:text-slate-400">
              <span>Shipping</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">${shipping.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-slate-800 dark:text-slate-100 pt-2.5 border-t border-slate-200/50 dark:border-slate-800 mt-2">
              <span>Total Paid</span>
              <span className="text-primary-600">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 2. RENDER USER ORDER HISTORY LIST VIEW
  const renderOrderList = () => {
    if (orders.length === 0) {
      return (
        <div className="text-center py-16 bg-white dark:bg-slate-800/20 border border-slate-200/50 rounded-3xl p-6">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaShoppingBag size={20} />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No Orders Placed Yet</h3>
          <p className="text-xs text-slate-405 mt-1">Once you complete a purchase, your orders will show up here.</p>
          <Link
            to="/books"
            className="mt-5 inline-block px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-bold rounded-xl shadow-sm"
          >
            Explore Catalog
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {orders.map((orderItem) => (
          <OrderCard key={orderItem._id} order={orderItem} />
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col md:flex-row gap-6">
      {/* Side navigation control panel */}
      <div className="md:w-64 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Main Console Panel */}
      <main className="flex-grow bg-white dark:bg-slate-800/40 backdrop-blur-md rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6 lg:p-8">
        {loading ? (
          <div className="h-40 flex items-center justify-center">
            <Loader size="lg" />
          </div>
        ) : (
          <>
            {!id && (
              <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
                  <FaShoppingBag className="text-primary-500 text-xl" /> Order History
                </h1>
                <p className="text-xs text-slate-450 mt-1">Review tracking statuses, receipts and order timelines</p>
              </div>
            )}
            {id ? renderOrderDetail() : renderOrderList()}
          </>
        )}
      </main>
    </div>
  );
};

export default Orders;
