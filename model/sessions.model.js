const {pool} = require('../config/db.js');

async function findrefreshtokenbySessionId(sessionId){
    try{const result = await pool.query(
        `SELECT  * FROM session WHERE id = ?`,[sessionId]
    )
        return result.rows[0];
    }catch(err){
        console.log(err);
    }
}
async function storeRefreshTokenhashed(id,managerId,token){
    console.log(id,managerId,token)
    try{const result = await pool.query(
        `INSERT INTO session(id,manager_id,refresh_token_hash)
        VALUES ($1,$2,$3)`,[id,managerId,token]
    )

        return result.rows[0];
    }catch(err){
        console.log(err);
    }
}
async function sessionIsActive(id){
    try{const result = await pool.query(
        `SELECT is_revoked FROM session WHERE id = ?`,[id]
    )
        return result.rows[0];
    }catch(err){
        console.log(err);
    }
}

async function findValidSession(sessionId, managerId){
    try{const result = await pool.query(
        `SELECT s.id AS session_id, s.is_revoked, s.expired_at ,s.refresh_token_hash,
            m.id AS manager_id, m.is_active
            FROM session AS s
            JOIN manager m ON s.manager_id = m.id
            WHERE m.id  = $1 AND  s.id = $2
              AND s.is_revoked = FALSE
              AND s.expired_at > CURRENT_TIMESTAMP`,[managerId,sessionId]
    )
        return result.rows[0];
    }catch(err){
        console.log(err);
    }
}
async function revokeSession(sessionId, managerId){
    try{
        const result = await pool.query(
            `UPDATE session 
            SET is_revoked = TRUE
            WHERE id=$1 AND manager_id=$2`,[sessionId, managerId]
        )
        return result.rowCount > 0;
    }catch(err){
        console.log(err);
    }
}
module.exports = {findrefreshtokenbySessionId,storeRefreshTokenhashed,findValidSession,revokeSession,};