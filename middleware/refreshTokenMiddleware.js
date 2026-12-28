const jwt = require("jsonwebtoken");
const crypto = require('node:crypto');
const { findValidSession}  = require('../model/session.model');
async function refreshTokenMiddleware(req, res, next){
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
        return res.status(401).send("Not logged in");
    }
    let decoded;

    try {
        decoded = jwt.verify(refreshToken, process.env.JWT_RESECRET);
    } catch (err) {
        return res.status(401).send("Invalid or expired refresh token");
    }

    if (!decoded?.sub || !decoded?.sessionId) {
        return res.status(401).send("Invalid refresh token");
    }


    const sessionId = decoded.sessionId;
    const managerId = decoded?.sub;
    const hashed_token = crypto.createHash('sha256').update(refreshToken).digest('hex');
    try {

        const session = await findValidSession(sessionId, managerId);

        if (!session) {
            return res.status(401).send("Malformed refresh token");
        }
        if (hashed_token !== session.refresh_token_hash) {
            return res.status(401).send("Malformed refresh token");
        }


        if (!session.is_active) {
            return res.status(403).send("Access denied");
        }

        const token = jwt.sign(
            {sub: String(managerId), sessionId: sessionId},
            process.env.JWT_SECRET,
            {expiresIn: '15m'}
        )
        res.cookie('access_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000,
            path: '/'
        });
        req.user = {
            id: session.manager_id,
            is_active: session.is_active,
        };
        req.sessionId = sessionId;
        next();
    }catch (err) {
            return next(err);
    }


}
module.exports = {refreshTokenMiddleware};