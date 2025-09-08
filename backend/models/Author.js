const mongoose_author = require('mongoose');
const AuthorSchema = new mongoose_author.Schema({
name: String,
slug: { type: String, index: true },
bio: String,
avatarUrl: String
}, { timestamps: true, collection: 'authors' });
module.exports = mongoose_author.model('Author', AuthorSchema);