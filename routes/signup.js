var express = require('express');
var router = express.Router();
require('dotenv').config();
const { getClient } = require('../util');
const result = require("pg/lib/query");
var brcypt = require("bcrypt");
const bcrypt = require("bcrypt");


router.get('/', async function(req, res) {
    res.render('signup',{title: 'Signup'});
})

router.post('/', async function(req, res) {
    let Client = await getClient();
    const {email, password} = req.body;
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    try{
        const result = await Client.query(
            'SELECT email FROM Manager WHERE email=$1',[email]
        )
        console.log(result.rows)
        if(result.rows.length === 0){

            const newUser = await Client.query(
                'INSERT INTO Manager (name,email, password_hash,department,store_id) VALUES ($1, $2,$3,$4,$5)',[req.body.name,email, hash,req.body.department,req.body.store_id]
            )
            return res.status(200).json(newUser);

        }
        return res.status(409).send({'error': `User with this ${email} already exists. Please try to sign in.`});
    }catch(err){
        console.log(err);
    }

})

module.exports = router;