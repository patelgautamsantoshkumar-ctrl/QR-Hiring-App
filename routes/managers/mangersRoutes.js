const express = require('express');
const router = express.Router();
const { signin, signout } = require('../../controllers/manager.controller.js');
const { authMiddleware } = require('../../middleware/authMiddleware');
const {refreshTokenMiddleware} = require("../../middleware/refreshTokenMiddleware");
const refresh = require("../../controllers/refresh.controller");

router.post('/signin', signin);

router.get('/test', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'Authentication successful',
        id: req.user.id
    });
});
router.post('/refresh', refreshTokenMiddleware, refresh);
router.post('/signout', refreshTokenMiddleware,signout )
module.exports = router;