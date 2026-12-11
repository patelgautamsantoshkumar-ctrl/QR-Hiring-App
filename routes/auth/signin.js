var express = require('express');
var router = express.Router();
require('dotenv').config();
const { getClient } = require('../../config/db');

router.get('/', async function(req, res) {
    res.render('signin',{title: 'Signin'});
})

router.post('/', async function(req, res) {
    const {email, password_hash} = req.body;

     try{
         let Client = await getClient();
         const result = await Client.query(
             'SELECT email,password_hash FROM Manager WHERE email = $1',
             [email]
         )
         if(result.rows.length === 0){
             return res.status(404).send('No such email found.')
         }

         if( result.rows[0].password_hash !== password_hash){
             return res.status(401).send('password is incorrect')
         }

         res.send(`Welcome back, ${email}`);

     }catch(err){
         console.log(err);
     }

})

module.exports = router;