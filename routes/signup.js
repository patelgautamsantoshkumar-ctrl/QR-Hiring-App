var express = require('express');
var router = express.Router();
require('dotenv').config();
const { getClient } = require('../util');
const result = require("pg/lib/query");

router.get('/', async function(req, res) {
    res.render('signup',{title: 'Signup'});
})

router.post('/', async function(req, res) {
    const {email, password} = req.body;

    try{
        const result = await getClient.query(
            'SELECT email FROM Manager WHERE email=$1',[email]
        )
        if(result.rows.length === 0){
            return res.status(409).send({'error': `User with this ${email} already exists. Please try to sign in.`});
        }
        const newUser = await getClient.query(
            'INSERT INTO Manager (email, password_hash) VALUES ($1, $2)',
        )
    }catch(err){
        console.log(err);
    }

})

module.exports = router;