const router = require('express').Router();
const bookCtrl = require('../controllers/bookController');

router.get('/', bookCtrl.list);

module.exports = router;
