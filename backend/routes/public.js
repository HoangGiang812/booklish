// routes/public.js
const router = require('express').Router();
const Author = require('../models/Author');
const Category = require('../models/Category');
const Publisher = require('../models/Publisher');
const Collection = require('../models/Collection');
const Book = require('../models/Book');

// === 1) Danh mục / Tác giả / NXB / Bộ sưu tập ===
router.get('/categories', async (req, res, next) => {
  try { res.json(await Category.find({}).sort({ name: 1 })); } catch (e) { next(e); }
});
router.get('/authors', async (req, res, next) => {
  try { res.json(await Author.find({}).sort({ name: 1 })); } catch (e) { next(e); }
});
router.get('/publishers', async (req, res, next) => {
  try { res.json(await Publisher.find({}).sort({ name: 1 })); } catch (e) { next(e); }
});
router.get('/collections', async (req, res, next) => {
  try { res.json(await Collection.find({}).sort({ name: 1 })); } catch (e) { next(e); }
});

// === 2) Tìm kiếm + Lọc + Sắp xếp sách ===
router.get('/books', async (req, res, next) => {
  try {
    const {
      q, categoryId, authorId, priceMin, priceMax,
      year, ratingMin, format, page = 1, limit = 12, sort
    } = req.query;

    const filter = {};
    if (q) filter.$text = { $search: q };                // cần text index (tiêu đề/slug/tags…)
    if (categoryId) filter.categoryIds = categoryId;     // gửi _id 24 hex
    if (authorId)   filter.authorIds = authorId;
    if (year)       filter.publishedYear = Number(year);
    if (ratingMin)  filter.ratingAvg = { $gte: Number(ratingMin) };
    if (format)     filter['variant.format'] = format;   // nếu bạn có field format ở book/inventory
    if (priceMin || priceMax) {
      filter.price = {};
      if (priceMin) filter.price.$gte = Number(priceMin);
      if (priceMax) filter.price.$lte = Number(priceMax);
    }

    const sortMap = {
      latest: { publishedYear: -1, _id: -1 },
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { ratingAvg: -1 },
      // bestseller: cần cột đếm/aggregation, tạm sort theo rating rồi price
      bestseller: { ratingAvg: -1, price: 1 }
    };
    const sortSpec = sortMap[sort] || { _id: -1 };

    const [items, total] = await Promise.all([
      Book.find(filter).sort(sortSpec)
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit)),
      Book.countDocuments(filter)
    ]);

    res.json({ items, total, page: Number(page), limit: Number(limit) });
  } catch (e) { next(e); }
});

// === 3) Gợi ý auto-complete ===
router.get('/books/suggest', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const items = await Book.find(
      { title: new RegExp(q, 'i') },
      { _id: 1, title: 1, slug: 1 }
    ).limit(8);
    res.json(items);
  } catch (e) { next(e); }
});

// === 4) Chi tiết sách theo slug hoặc id ===
router.get('/books/slug/:slug', async (req, res, next) => {
  try {
    const book = await Book.findOne({ slug: req.params.slug });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ book });
  } catch (e) { next(e); }
});
router.get('/books/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ book });
  } catch (e) { next(e); }
});

// === 5) Sách liên quan ===
router.get('/books/:id/related', async (req, res, next) => {
  try {
    const cur = await Book.findById(req.params.id);
    if (!cur) return res.status(404).json({ message: 'Book not found' });

    const items = await Book.find({
      _id: { $ne: cur._id },
      $or: [
        { categoryIds: { $in: cur.categoryIds } },
        { authorIds:   { $in: cur.authorIds } }
      ]
    }).limit(8);

    res.json({ items });
  } catch (e) { next(e); }
});

module.exports = router;
