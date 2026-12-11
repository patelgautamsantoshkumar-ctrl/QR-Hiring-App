const express = require('express');
const router = express.Router();
const {signin} = require('../../controllers/manager.controller.js');
router.post('/signin', signin);
module.exports = router;
