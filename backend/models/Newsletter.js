const mongoose_newsletter = require('mongoose');
const NewsletterSchema = new mongoose_newsletter.Schema({
email: String,
isActive: Boolean,
createdAt: Date
}, { timestamps: false, collection: 'newsletters' });
module.exports = mongoose_newsletter.model('Newsletter', NewsletterSchema);