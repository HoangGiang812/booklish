const mongoose_contact = require('mongoose');
const ContactSchema = new mongoose_contact.Schema({
name: String,
email: String,
subject: String,
message: String,
status: String,
createdAt: Date
}, { timestamps: false, collection: 'contacts' });
module.exports = mongoose_contact.model('Contact', ContactSchema);