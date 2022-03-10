const express = require('express');
const router = express.Router();
const handler = require('../handler/authentication');

router.post('/register', handler.register);

router.post('/login', handler.logIn);

router.get('/logout', handler.logOut);

module.exports = router;