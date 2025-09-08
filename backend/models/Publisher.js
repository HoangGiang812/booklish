const mongoose_publisher = require('mongoose');
const PublisherSchema = new mongoose_publisher.Schema({
name: String,
slug: { type: String, index: true },
address: String,
contactEmail: String
}, { timestamps: true, collection: 'publishers' });
module.exports = mongoose_publisher.model('Publisher', PublisherSchema);