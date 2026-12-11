
const {findmanagerByEmail} = require('../model/manager.model');
const { signinSchema } = require('../validators/managerValidator');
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
        const isValid = await bcrypt.compare(password, manager.password_hash)

        if(!isValid){
            return res.status(401).send({
                message: 'Invalid EMAIL or password',
            })
        };
        const token = jwt.sign(
        {sub: String(manager.id)},
        process.env.JWT_SECRET
        )

        return res.status(200).send({
            message: 'Successfully Sign in',
            token,
        })
    }catch(err){
        console.log(err);
        return res.status(500).json({
            message: 'Internal server error'
        })
    }
}
module.exports ={signin}