const mongoose_coupon = require('mongoose');
const CouponSchema = new mongoose_coupon.Schema({
code: { type: String, unique: true, index: true },
type: { type: String, enum: ['percent','fixed'] },
value: Number,
minOrderValue: { type: Number, default: 0 },
maxDiscountValue: Number,
startAt: Date,
endAt: Date,
usageLimit: { type: Number, default: 0 },
usedCount: { type: Number, default: 0 },
perUserLimit: { type: Number, default: 0 },
applicableCategoryIds: [{ type: mongoose_coupon.Schema.Types.ObjectId, ref: 'Category' }],
isActive: { type: Boolean, default: true }
}, { timestamps: true, collection: 'coupons' });
module.exports = mongoose_coupon.model('Coupon', CouponSchema);