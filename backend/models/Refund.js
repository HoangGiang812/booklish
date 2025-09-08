const mongoose_refund = require('mongoose');
const RefundLineSchema = new mongoose_refund.Schema({
orderItemIndex: Number,
qty: Number,
reason: String
}, { _id: false });
const RefundSchema = new mongoose_refund.Schema({
orderId: { type: mongoose_refund.Schema.Types.ObjectId, ref: 'Order', index: true },
userId: { type: mongoose_refund.Schema.Types.ObjectId, ref: 'User', index: true },
type: { type: String, enum: ['FULL','PARTIAL'] },
lines: [RefundLineSchema],
status: { type: String, enum: ['REQUESTED','APPROVED','REJECTED','REFUNDED'], default: 'REQUESTED' },
note: String
}, { timestamps: true, collection: 'refunds' });
module.exports = mongoose_refund.model('Refund', RefundSchema);