const jwt = require("jsonwebtoken");
async function refresh(req, res) {
    const userId = req.user.id;
    const sessionId = req.sessionId

    const token =  jwt.sign(
        {sub:String(userId),
        sessionId: sessionId,},
        process.env.JWT_SECRET,
        {expiresIn: "15m"}
    )

    res.cookie('access_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 15 * 60 * 1000,//15m
        path: '/'
    });

    return res.status(200).json({
        message: 'Access token refreshed successfully'
    });


}
module.exports = refresh;