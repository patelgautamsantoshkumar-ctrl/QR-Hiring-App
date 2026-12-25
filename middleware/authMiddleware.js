const jwt = require('jsonwebtoken');
const { findmanagerById } = require('../model/manager.model');
async function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'No valid token provided'
        });
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
        return res.status(401).json({
            error: 'No token provided',
        })
    }
    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
        return res.status(401).json({
            error: 'Invalid or expired token'
        });
    }

    if (!decoded) {
        return res.status(401).json({
            error: 'Invalid token',
        })
    }


    try {
        const manager = await findmanagerById(decoded.sub);

        if (!manager) {
            return res.status(401).json({
                error: 'Account not found'
            });
        }
        if (!manager.is_active) {
            return res.status(403).json({
                error: 'Account disabled'
            });
        }

        req.user = manager;
        console.log(req.user);
        next();

    } catch (err) {
        next(err);
    }
}
exports.authMiddleware = authMiddleware;