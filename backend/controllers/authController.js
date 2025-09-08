// controllers/authController.js
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { signAccess, signRefresh } = require('../utils/jwt');
const { nanoid } = require('nanoid');
const { send } = require('../utils/email');

/** REGISTER */
async function register(req, res, next) {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Email và mật khẩu là bắt buộc' });

    const existed = await User.findOne({ email });
    if (existed) return res.status(400).json({ message: 'Email đã tồn tại' });

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      email, passwordHash: hash, name,
      role: 'customer', provider: 'local',
      isActive: true, emailVerified: false
    });

    user.emailVerifyToken = nanoid(32);
    await user.save();

    const link = `${process.env.APP_URL || 'http://localhost:4000'}/verify/${user.emailVerifyToken}`;
    await send(user.email, 'Xác thực email', { text: `Link: ${link}`, html: `<a href="${link}">${link}</a>` });
    console.log('Verify token ->', user.emailVerifyToken);

    res.json({ ok: true, message: 'Đăng ký thành công, vui lòng kiểm tra email để xác thực.' });
  } catch (err) { next(err); }
}

/** LOGIN */
async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Thiếu email hoặc mật khẩu' });

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ message: 'Sai email hoặc mật khẩu' });
    if (!user.isActive) return res.status(403).json({ message: 'Tài khoản đã bị khoá' });

    const accessToken = signAccess({ id: user._id, role: user.role });
    const refreshToken = signRefresh({ id: user._id });

    user.refreshTokens.push(refreshToken);
    await user.save();

    res.json({ accessToken, refreshToken });
  } catch (err) { next(err); }
}

/** REFRESH */
async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return res.status(400).json({ message: 'Thiếu refresh token' });

    const user = await User.findOne({ refreshTokens: refreshToken });
    if (!user) return res.status(401).json({ message: 'Refresh token không hợp lệ' });

    const newAccess = signAccess({ id: user._id, role: user.role });
    res.json({ accessToken: newAccess });
  } catch (err) { next(err); }
}

/** LOGOUT */
async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return res.status(400).json({ message: 'Thiếu refresh token' });

    await User.updateOne({ refreshTokens: refreshToken }, { $pull: { refreshTokens: refreshToken } });
    res.json({ ok: true });
  } catch (err) { next(err); }
}

/** FORGOT */
async function forgot(req, res, next) {
  try {
    const { email } = req.body || {};
    if (!email) return res.status(400).json({ message: 'Email là bắt buộc' });

    const user = await User.findOne({ email });
    // Luôn trả ok để tránh lộ thông tin tài khoản
    if (!user) return res.json({ ok: true, message: 'Nếu email tồn tại, chúng tôi đã gửi hướng dẫn đặt lại.' });

    user.resetPasswordToken = nanoid(32);
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1h
    await user.save();

    const link = `${process.env.APP_URL || 'http://localhost:4000'}/reset/${user.resetPasswordToken}`;
    await send(email, 'Đặt lại mật khẩu', {
      text: `Link đặt lại: ${link}`,
      html: `Link đặt lại: <a href="${link}">${link}</a>`
    });
    console.log('Reset token ->', user.resetPasswordToken);

    res.json({ ok: true, message: 'Nếu email tồn tại, chúng tôi đã gửi hướng dẫn đặt lại.' });
  } catch (err) { next(err); }
}

/** RESET */
async function reset(req, res, next) {
  try {
    const { token, password } = req.body || {};
    if (!token || !password) return res.status(400).json({ message: 'Thiếu token hoặc mật khẩu' });

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() }
    });
    if (!user) return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });

    user.passwordHash = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ ok: true, message: 'Đặt lại mật khẩu thành công' });
  } catch (err) { next(err); }
}

/** VERIFY EMAIL */
async function verifyEmail(req, res, next) {
  try {
    const { token } = req.params;
    const user = await User.findOne({ emailVerifyToken: token });
    if (!user) return res.status(400).json({ message: 'Token không hợp lệ' });

    user.emailVerified = true;
    user.emailVerifyToken = undefined;
    await user.save();

    res.json({ ok: true, message: 'Xác thực email thành công' });
  } catch (err) { next(err); }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  forgot,
  reset,
  verifyEmail
};
