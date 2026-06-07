const router = require('express').Router();

router.use('/api', require('./api/ai'));

module.exports = router;