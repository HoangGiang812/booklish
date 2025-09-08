const dayjs = require('dayjs');
const Book = require('../models/Book');
const Coupon = require('../models/Coupon');
const Order = require('../models/Order');
const Refund = require('../models/Refund');
const User = require('../models/User');

//
// DASHBOARD
//
exports.dashboard = async (req, res, next) => {
  try {
    const [revenueByDay, byStatus, topBooks, topCustomers] = await Promise.all([
      Order.aggregate([
        { $match: { status: 'COMPLETED' } },
        { $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totals.grandTotal' },
          orders: { $sum: 1 }
        }},
        { $sort: { _id: 1 } }
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.aggregate([
        { $unwind: '$items' },
        { $group: { _id: '$items.bookId', qty: { $sum: '$items.qty' }, revenue: { $sum: '$items.lineTotal' } } },
        { $sort: { qty: -1 } }, { $limit: 10 },
        { $lookup: { from: 'books', localField: '_id', foreignField: '_id', as: 'book' } },
        { $unwind: '$book' },
        { $project: { _id: 0, bookId: '$book._id', title: '$book.title', qty: 1, revenue: 1 } }
      ]),
      Order.aggregate([
        { $group: { _id: '$userId', total: { $sum: '$totals.grandTotal' }, orders: { $sum: 1 } } },
        { $sort: { total: -1 } }, { $limit: 10 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { _id: 0, userId: '$user._id', email: '$user.email', total: 1, orders: 1 } }
      ])
    ]);
    res.json({ ok: true, revenueByDay, byStatus, topBooks, topCustomers });
  } catch (err) { next(err); }
};

//
// BOOKS CRUD
//
exports.listBooks = async (req, res, next) => {
  try {
    const { q, categoryId, authorId, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (q) filter.$text = { $search: q };
    if (categoryId) filter.categoryIds = categoryId;
    if (authorId) filter.authorIds = authorId;

    const [items, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      Book.countDocuments(filter)
    ]);

    res.json({ ok: true, items, total });
  } catch (err) { next(err); }
};

exports.createBook = async (req, res, next) => {
  try {
    const doc = await Book.create(req.body);
    res.json({ ok: true, item: doc });
  } catch (err) { next(err); }
};

exports.updateBook = async (req, res, next) => {
  try {
    const doc = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ message: 'Book not found' });
    res.json({ ok: true, item: doc });
  } catch (err) { next(err); }
};

exports.deleteBook = async (req, res, next) => {
  try {
    const doc = await Book.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Book not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
};

//
// COUPONS CRUD
//
exports.listCoupons = async (req, res, next) => {
  try {
    const items = await Coupon.find({}).sort({ createdAt: -1 });
    res.json({ ok: true, items });
  } catch (err) { next(err); }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const item = await Coupon.create(req.body);
    res.json({ ok: true, item });
  } catch (err) { next(err); }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const item = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ ok: true, item });
  } catch (err) { next(err); }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    const item = await Coupon.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Coupon not found' });
    res.json({ ok: true });
  } catch (err) { next(err); }
};

//
// ORDERS
//
exports.listOrders = async (req, res, next) => {
  try {
    const { status, qUser, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    // lọc theo user email (tùy chọn)
    if (qUser) {
      const users = await User.find({ email: new RegExp(qUser, 'i') }, { _id: 1 });
      filter.userId = { $in: users.map(u => u._id) };
    }

    // lọc theo thời gian tạo đơn
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = dayjs(dateFrom).startOf('day').toDate();
      if (dateTo) filter.createdAt.$lte = dayjs(dateTo).endOf('day').toDate();
    }

    const [items, total] = await Promise.all([
      Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      Order.countDocuments(filter)
    ]);

    res.json({ ok: true, items, total });
  } catch (err) { next(err); }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['PENDING','PROCESSING','SHIPPING','COMPLETED','CANCELED','REFUNDED'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });

    const o = await Order.findById(req.params.id);
    if (!o) return res.status(404).json({ message: 'Order not found' });

    o.status = status;
    await o.save();

    res.json({ ok: true });
  } catch (err) { next(err); }
};

//
// REFUNDS
//
exports.listRefunds = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const [items, total] = await Promise.all([
      Refund.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      Refund.countDocuments(filter)
    ]);

    res.json({ ok: true, items, total });
  } catch (err) { next(err); }
};

exports.resolveRefund = async (req, res, next) => {
  try {
    const { action } = req.body; // APPROVE / REJECT / REFUND
    const r = await Refund.findById(req.params.id);
    if (!r) return res.status(404).json({ message: 'Refund not found' });

    if (action === 'APPROVE') r.status = 'APPROVED';
    else if (action === 'REJECT') r.status = 'REJECTED';
    else if (action === 'REFUND') { 
      r.status = 'REFUNDED';
      await Order.updateOne({ _id: r.orderId }, { $set: { status: 'REFUNDED' } });
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }

    await r.save();
    res.json({ ok: true });
  } catch (err) { next(err); }
};

//
// USERS
//
exports.listUsers = async (req, res, next) => {
  try {
    const { q, role, isActive, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (q) filter.email = new RegExp(q, 'i');
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const [items, total] = await Promise.all([
      User.find(filter, { passwordHash: 0, refreshTokens: 0 }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)),
      User.countDocuments(filter)
    ]);

    res.json({ ok: true, items, total });
  } catch (err) { next(err); }
};

exports.toggleUserActive = async (req, res, next) => {
  try {
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'User not found' });
    u.isActive = !u.isActive;
    await u.save();
    res.json({ ok: true, isActive: u.isActive });
  } catch (err) { next(err); }
};

exports.setUserRole = async (req, res, next) => {
  try {
    const { role } = req.body; // 'admin' | 'staff' | 'customer'
    const allowed = ['admin', 'staff', 'customer'];
    if (!allowed.includes(role)) return res.status(400).json({ message: 'Invalid role' });

    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'User not found' });

    u.role = role;
    await u.save();
    res.json({ ok: true, role: u.role });
  } catch (err) { next(err); }
};
