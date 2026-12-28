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


async function findmanagerById(id) {
    try{const result = await pool.query(
        `SELECT m.id, m.is_store_manager, m.store_id, m.is_active, s.org_id
        FROM manager m
        JOIN store s ON m.store_id= s.id
        WHERE m.id = $1`,[id]);
        return result.rows[0];
    } catch (err){
        console.log("Error finding manager by id ", err);
        throw err;
    }
}

async function isactive(id) {
    try{const result = await pool.query(
        `SELECT is_active FROM manager WHERE m.id = $1`,[id]
    )
        return result.rows[0];
    }catch(err){
        console.log("Error finding manager by id ", err);
    }
}

module.exports = {findmanagerByEmail , findmanagerById,isactive};
