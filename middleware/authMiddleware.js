const jwt = require('jsonwebtoken');

const {findValidSession} = require('../model/sessions.model');
async function authMiddleware(req, res, next) {


    const token = req.cookies.access_token;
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

    if (!decoded?.sub || !decoded?.sessionId) {
        return res.status(401).json({
            error: 'Invalid token',
        })
    }


    try {
        const manager = await findValidSession(decoded.sessionId, decoded.sub);

        if (!manager) {
            return res.status(401).json({
                error: 'Invalid or expired session'
            });
        }
        if (!manager.is_active) {
            return res.status(403).json({
                error: 'Account disabled'
            });
        }



        req.user = manager;
        req.sessionId = decoded.sessionId;
        next();

    } catch (err) {
        next(err);
    }
}
exports.authMiddleware = authMiddleware;