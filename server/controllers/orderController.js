const Order = require('../models/Order');
const Book = require('../models/Book');
const Cart = require('../models/Cart');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    discountApplied,
    totalPrice,
  } = req.body;

  try {
    if (!orderItems || orderItems.length === 0) {
      res.status(400);
      return next(new Error('No order items'));
    }

    // Verify stock availability and decrement
    for (const item of orderItems) {
      const book = await Book.findById(item.book);
      if (!book) {
        res.status(404);
        return next(new Error(`Book not found: ${item.title}`));
      }
      if (book.stock < item.quantity) {
        res.status(400);
        return next(new Error(`Insufficient stock for "${book.title}". Available: ${book.stock}`));
      }
    }

    // Deduct stock
    for (const item of orderItems) {
      await Book.findByIdAndUpdate(item.book, {
        $inc: { stock: -item.quantity },
      });
    }

    const order = new Order({
      user: req.user._id,
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountApplied,
      totalPrice,
    });

    const createdOrder = await order.save();

    // Clear user cart on successful checkout
    await Cart.findOneAndUpdate({ user: req.user._id }, { items: [], totalPrice: 0 });

    // Send Order Confirmation Email
    try {
      const message = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
          <h1 style="color: #4f46e5;">Order Confirmed! 🎉</h1>
          <p style="color: #334155; font-size: 16px;">Hi ${req.user.name}, thank you for your order.</p>
          <p style="color: #334155; font-size: 16px;">Your order ID is: <strong>${createdOrder._id}</strong></p>
          <p style="color: #334155; font-size: 16px;">Total Amount: <strong>$${totalPrice.toFixed(2)}</strong></p>
          <div style="text-align: center; margin-top: 30px;">
            <a href="${req.protocol}://${req.get('host').replace('5000', '5173')}/orders/${createdOrder._id}" style="background-color: #8b5cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">View Order Details</a>
          </div>
        </div>
      `;
      await sendEmail({
        email: req.user.email,
        subject: `Order Confirmation - ${createdOrder._id}`,
        message,
      });
    } catch (err) {
      console.error('Failed to send order confirmation email:', err);
    }

    res.status(201).json(createdOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (order) {
      // Check if user is owner of the order OR admin
      if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        res.status(403);
        return next(new Error('Not authorized to view this order'));
      }
      res.json(order);
    } else {
      res.status(404);
      return next(new Error('Order not found'));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  const { status } = req.body;

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    order.status = status;

    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      order.isPaid = true; // COD or paid on delivery
      order.paidAt = Date.now();
    } else if (status === 'Cancelled') {
      // Return stock back to inventory if order is cancelled
      for (const item of order.orderItems) {
        await Book.findByIdAndUpdate(item.book, {
          $inc: { stock: item.quantity },
        });
      }
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order to paid (online payments)
// @route   PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404);
      return next(new Error('Order not found'));
    }

    order.isPaid = true;
    order.paidAt = Date.now();
    order.paymentResult = {
      id: req.body.id,
      status: req.body.status,
      update_time: req.body.update_time,
      email_address: req.body.email_address,
    };

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getOrders,
  updateOrderStatus,
  updateOrderToPaid,
};
