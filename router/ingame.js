const express = require('express');
const router = express.Router();
const handler = require('../handler/ingame');

router.post('/ath', handler.authorization);

router.post('/dsc', handler.reportDiscovery);

router.post('/dah', handler.reportDeath);

router.post('/eto', handler.reportExtraordinary);

router.post('/qry', handler.queryExtraordinaryProb);

module.exports = router;