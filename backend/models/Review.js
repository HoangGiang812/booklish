const mongoose_review = require('mongoose');
const ReviewSchema = new mongoose_review.Schema({
userId: { type: mongoose_review.Schema.Types.ObjectId, ref: 'User', index: true },
bookId: { type: mongoose_review.Schema.Types.ObjectId, ref: 'Book', index: true },
rating: { type: Number, min: 1, max: 5 },
title: String,
content: String,
photos: [String],
isApproved: { type: Boolean, default: true }
}, { timestamps: true, collection: 'reviews' });
ReviewSchema.index({ userId: 1, bookId: 1 }, { unique: true });
module.exports = mongoose_review.model('Review', ReviewSchema);