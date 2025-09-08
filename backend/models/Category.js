const mongoose_category = require('mongoose');
const CategorySchema = new mongoose_category.Schema({
name: String,
slug: { type: String, index: true },
description: String
}, { timestamps: true, collection: 'categories' });
module.exports = mongoose_category.model('Category', CategorySchema);