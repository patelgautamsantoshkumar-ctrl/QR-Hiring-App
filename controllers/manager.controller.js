
const {findmanagerByEmail,isactive} = require('../model/manager.model');
const {storeRefreshTokenhashed,revokeSession} = require('../model/sessions.model');
const { signinSchema } = require('../validators/managerValidator');
const crypto = require('node:crypto');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

async function signin(req, res) {
    try{
        const result = signinSchema.safeParse(req.body);
        if(!result.success){
            return res.status(400).send({
                message: 'Invalid input',
                error: result.error.issues
            });

        }

        const{ email, password } = result.data;

        const manager = await findmanagerByEmail(email);
        if(!manager){
            return res.status(401).send({
                message: 'Invalid email or password',
            })
        }
        if(!manager.is_active){
            return res.status(403).send({
                message: 'Access disabled',
            })
        }
        const isValid = await bcrypt.compare(password, manager.password_hash)

        if(!isValid){
            return res.status(401).send({
                message: 'Invalid EMAIL or password',
            })
        }
        const sessionId = crypto.randomUUID()
        const token = jwt.sign(
            {sub: String(manager.id),sessionId:sessionId},
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        )


        const refreshToken = jwt.sign(
            {sub: String(manager.id), sessionId:sessionId},
            process.env.JWT_RESECRET,
            { expiresIn: '3d' }
        )
        const hashed_token = crypto.createHash('sha256').update(refreshToken).digest('hex');
        const a=  await storeRefreshTokenhashed(sessionId,manager.id,hashed_token);

        res.cookie('refreshToken', refreshToken,{

            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict', // or 'lax' for top-level navigations
            maxAge: 3 * 24 * 60 * 60 * 1000, //3d
            path: '/',

        });


        res.cookie('access_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict', // or 'lax' for top-level navigations
            maxAge: 15 * 60 * 1000, // milliseconds (15 min)
            path: '/',
        });

        return res.status(200).send({
            message: 'Successfully Sign in'

        })
    }catch(err){
        console.log(err);
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}
async function signout(req, res) {
    const sessionId = req.sessionId;
    const userid = req.user.id;
    try {
         await revokeSession(sessionId, userid);
    }catch(err){
        console.log(err);
    }

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/'
    };
    res.clearCookie('refreshToken',cookieOptions);
    res.clearCookie('access_token',cookieOptions);
    res.status(200).send({
        message: 'Successfully Sign out'
    })
}
module.exports ={signin, signout}