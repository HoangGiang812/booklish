const router = require('express').Router();
const auth = require('../middlewares/auth');
const requireRole = require('../middlewares/requireRole');
const admin = require('../controllers/adminController');

const mustStaff = [auth, requireRole(['admin', 'staff'])];

// Dashboard
router.get('/dashboard', ...mustStaff, admin.dashboard);

// Books
router.get('/books', ...mustStaff, admin.listBooks);
router.post('/books', ...mustStaff, admin.createBook);
router.put('/books/:id', ...mustStaff, admin.updateBook);
router.delete('/books/:id', ...mustStaff, admin.deleteBook);

// Coupons
router.get('/coupons', ...mustStaff, admin.listCoupons);
router.post('/coupons', ...mustStaff, admin.createCoupon);
router.put('/coupons/:id', ...mustStaff, admin.updateCoupon);
router.delete('/coupons/:id', ...mustStaff, admin.deleteCoupon);

// Orders
router.get('/orders', ...mustStaff, admin.listOrders);
router.post('/orders/:id/status', ...mustStaff, admin.updateOrderStatus);

// Refunds
router.get('/refunds', ...mustStaff, admin.listRefunds);
router.post('/refunds/:id/resolve', ...mustStaff, admin.resolveRefund);

// Users
router.get('/users', ...mustStaff, admin.listUsers);
router.post('/users/:id/toggle-active', ...mustStaff, admin.toggleUserActive);
router.post('/users/:id/set-role', ...mustStaff, admin.setUserRole);

module.exports = router;
