const Order = require('../models/Order');

exports.myOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user.id });
    res.json(orders);
  } catch (err) { next(err); }
};
