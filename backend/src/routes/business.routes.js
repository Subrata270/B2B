const express = require('express');
const router = express.Router();
const businessCtrl = require('../controllers/business.controller');
const auth = require('../middlewares/auth.middleware');

router.get('/', businessCtrl.list);
router.get('/:id', businessCtrl.get);
router.post('/', auth, businessCtrl.create);
router.patch('/:id', auth, businessCtrl.update);
router.delete('/:id', auth, businessCtrl.remove);

module.exports = router;
