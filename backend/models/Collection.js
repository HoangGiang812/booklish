const mongoose_collection = require('mongoose');
const CollectionSchema = new mongoose_collection.Schema({
name: String,
slug: { type: String, index: true },
description: String
}, { timestamps: true, collection: 'collections' });
module.exports = mongoose_collection.model('Collection', CollectionSchema);