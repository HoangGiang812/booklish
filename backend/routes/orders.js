const router = require('express').Router();
const orderCtrl = require('../controllers/orderController');
const auth = require('../middlewares/auth');

router.get('/me', auth, orderCtrl.myOrders);

module.exports = router;
