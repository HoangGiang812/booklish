// routes/auth.js
const router = require('express').Router();
const authCtrl = require('../controllers/authController');

// Debug để chắc chắn export đủ:
console.log('[auth routes] exports:', Object.keys(authCtrl));
console.log('authCtrl module path:', require.resolve('../controllers/authController'));

router.post('/register', authCtrl.register);
router.post('/login',    authCtrl.login);
router.post('/refresh',  authCtrl.refresh);
router.post('/logout',   authCtrl.logout);
router.post('/forgot',   authCtrl.forgot);
router.post('/reset',    authCtrl.reset);
router.get('/verify/:token', authCtrl.verifyEmail);

module.exports = router;
