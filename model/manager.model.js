const {pool} = require('../config/db.js');

async function findmanagerByEmail(email) {
    try{const result = await pool.query(
        `SELECT * FROM manager WHERE email = $1`,[email]);
        return result.rows[0];
    }catch(err) {
        console.log("Error finding the manager by email:", err);
        throw err;
    }
}
module.exports = {findmanagerByEmail};