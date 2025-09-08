const mongoose_book = require('mongoose');
const { Schema: SchemaBook, Types: TypesBook } = mongoose_book;
const BookSchema = new SchemaBook({
title: { type: String },
slug: { type: String, unique: true, index: true },
authorIds: [{ type: SchemaBook.Types.ObjectId, ref: 'Author', index: true }],
categoryIds: [{ type: SchemaBook.Types.ObjectId, ref: 'Category', index: true }],
price: Number,
ratingAvg: Number,
coverUrl: String,
tags: [String],
featured: Boolean,
publishedYear: Number,
language: String,
numberOfPages: Number
}, { timestamps: true, collection: 'books' });
BookSchema.index({ title: 'text', tags: 'text' });
module.exports = mongoose_book.model('Book', BookSchema);