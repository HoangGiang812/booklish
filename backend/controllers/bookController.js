const Book = require('../models/Book');
const Author = require('../models/Author');
const Category = require('../models/Category');
const Inventory = require('../models/Inventory');

exports.list = async (req, res, next) => {
  try {
    const { q, category } = req.query;
    const filter = {};
    if (q) filter.$text = { $search: q };
    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) filter.categoryIds = cat._id;
    }
    const books = await Book.find(filter).limit(20);
    res.json(books);
  } catch (err) { next(err); }
};
