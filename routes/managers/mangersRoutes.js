const express = require('express');
const router = express.Router();
const { signin } = require('../../controllers/manager.controller.js');
const { authMiddleware } = require('../../middleware/authMiddleware');

router.post('/signin', signin);

router.get('/test', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'Authentication successful',
        id: req.user.id
    });
});

module.exports = router;