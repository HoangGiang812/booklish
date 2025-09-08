const router = require('express').Router();
const requireAuth = require('../middlewares/requireAuth');
const User = require('../models/User');

//
// GET /api/users/me -> lấy hồ sơ cá nhân
//
router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.auth.id)
      .select('-passwordHash -refreshTokens -emailVerifyToken -resetPasswordToken -resetPasswordExpires');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ ok: true, user });
  } catch (err) { next(err); }
});

//
// PUT /api/users/me -> cập nhật toàn bộ thông tin
//
router.put('/me', requireAuth, async (req, res, next) => {
  try {
    const { name, phone, avatarUrl } = req.body || {};
    const set = {};
    if (name !== undefined) set.name = name;
    if (phone !== undefined) set.phone = phone;
    if (avatarUrl !== undefined) set.avatarUrl = avatarUrl;

    const user = await User.findByIdAndUpdate(
      req.auth.id,
      { $set: set },
      { new: true, runValidators: true }
    ).select('-passwordHash -refreshTokens -emailVerifyToken -resetPasswordToken -resetPasswordExpires');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ ok: true, user });
  } catch (err) { next(err); }
});
// GET /api/users/addresses - lấy danh sách địa chỉ
router.get('/addresses', requireAuth, async (req, res, next) => {
  try {
    const u = await User.findById(req.auth.id, { addresses: 1, _id: 0 });
    res.json({ ok: true, items: u?.addresses || [] });
  } catch (e) { next(e); }
});
// PUT /api/users/addresses/:index - cập nhật toàn bộ địa chỉ theo index
router.put('/addresses/:index', requireAuth, async (req, res, next) => {
  try {
    const idx = Number(req.params.index);
    const u = await User.findById(req.auth.id);
    if (!u) return res.status(404).json({ message: 'User not found' });
    if (Number.isNaN(idx) || idx < 0 || idx >= u.addresses.length) {
      return res.status(400).json({ message: 'index không hợp lệ' });
    }

    const { label, receiver, phone, province, district, ward, detail, isDefault } = req.body || {};
    if (!receiver || !phone) {
      return res.status(400).json({ message: 'receiver & phone là bắt buộc' });
    }

    // Nếu set mặc định → clear flag các địa chỉ khác
    if (isDefault) u.addresses.forEach((a, i) => a.isDefault = i === idx);

    // Ghi đè toàn bộ object
    u.addresses[idx] = { label, receiver, phone, province, district, ward, detail, isDefault: !!isDefault };

    await u.save();
    res.json({ ok: true, items: u.addresses });
  } catch (e) { next(e); }
});
// POST /api/users/addresses - thêm địa chỉ
router.post('/addresses', requireAuth, async (req, res, next) => {
  try {
    const { label, receiver, phone, province, district, ward, detail, isDefault } = req.body || {};
    if (!receiver || !phone) return res.status(400).json({ message: 'receiver & phone là bắt buộc' });

    const u = await User.findById(req.auth.id);
    if (!u) return res.status(404).json({ message: 'User not found' });

    // nếu set mặc định -> bỏ cờ mặc định ở các địa chỉ khác
    if (isDefault) u.addresses.forEach(a => a.isDefault = false);

    u.addresses.push({ label, receiver, phone, province, district, ward, detail, isDefault: !!isDefault });
    await u.save();

    res.json({ ok: true, items: u.addresses });
  } catch (e) { next(e); }
});

// DELETE /api/users/addresses/:index - xoá 1 địa chỉ theo index
router.delete('/addresses/:index', requireAuth, async (req, res, next) => {
  try {
    const idx = Number(req.params.index);
    const u = await User.findById(req.auth.id);
    if (!u) return res.status(404).json({ message: 'User not found' });
    if (Number.isNaN(idx) || idx < 0 || idx >= u.addresses.length) {
      return res.status(400).json({ message: 'index không hợp lệ' });
    }
    u.addresses.splice(idx, 1);
    await u.save();
    res.json({ ok: true, items: u.addresses });
  } catch (e) { next(e); }
});
module.exports = router;
