const router = require('express').Router();
const auth = require('../middleware/auth');
const { resolve } = require('../controllers/incidentController');

router.patch('/:incidentId/resolve', auth, resolve);

module.exports = router;
