const User = require('../models/User');
const Book = require('../models/Book');
const Order = require('../models/Order');

// @desc    Get Admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalBooks = await Book.countDocuments({});
    const totalOrders = await Order.countDocuments({});

    // Calculate total revenue from completed/delivered orders, or all paid orders
    const salesData = await Order.aggregate([
      {
        $match: {
          $or: [{ isPaid: true }, { status: 'Delivered' }],
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalPrice' },
        },
      },
    ]);

    const totalSales = salesData.length > 0 ? salesData[0].totalRevenue : 0;

    // Monthly sales aggregation for graphing/trends
    const monthlySales = await Order.aggregate([
      {
        $match: {
          $or: [{ isPaid: true }, { status: 'Delivered' }],
        },
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          revenue: { $sum: '$totalPrice' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Format monthly sales
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const salesTrend = monthlySales.map((item) => ({
      month: months[item._id - 1],
      revenue: item.revenue,
      orders: item.count,
    }));

    // Recent orders
    const recentOrders = await Order.find({})
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalUsers,
      totalBooks,
      totalOrders,
      totalSales,
      salesTrend,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
const updateUserRole = async (req, res, next) => {
  const { role } = req.body;

  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    user.role = role || user.role;
    const updatedUser = await user.save();

    res.json(updatedUser);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      res.status(404);
      return next(new Error('User not found'));
    }

    // Prevent deleting oneself
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      return next(new Error('Cannot delete your own admin account'));
    }

    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  updateUserRole,
  deleteUser,
};
