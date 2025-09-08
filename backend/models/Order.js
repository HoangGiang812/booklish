const mongoose_order = require('mongoose');
const OrderItemSchema = new mongoose_order.Schema({
bookId: { type: mongoose_order.Schema.Types.ObjectId, ref: 'Book' },
inventoryId: { type: mongoose_order.Schema.Types.ObjectId, ref: 'Inventory' },
title: String,
sku: String,
qty: Number,
unitPrice: Number,
lineTotal: Number
}, { _id: false });
const OrderSchema = new mongoose_order.Schema({
userId: { type: mongoose_order.Schema.Types.ObjectId, ref: 'User', index: true },
status: { type: String, enum: ['PENDING','PROCESSING','SHIPPING','COMPLETED','CANCELED','REFUNDED'] },
items: [OrderItemSchema],
totals: {
subTotal: Number,
discount: Number,
shippingFee: Number,
grandTotal: Number
},
couponCode: { type: String, default: null },
shipping: {
addressSnapshot: mongoose_order.Schema.Types.Mixed,
carrier: String,
trackingCode: String,
estimatedDays: Number
},
payment: {
method: String,
status: String,
transactionId: String
},
notes: [String]
}, { timestamps: true, collection: 'orders' });
module.exports = mongoose_order.model('Order', OrderSchema);