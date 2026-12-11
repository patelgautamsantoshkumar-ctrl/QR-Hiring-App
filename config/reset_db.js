require('dotenv').config();
const { pool } = require('../config/db');

async function emptyDatabase() {
    try {
        await pool.query(`
            TRUNCATE TABLE Address, Manager, Applicants, Store, Organization, Admin 
            RESTART IDENTITY CASCADE;
        `);
        console.log('Database emptied and IDs reset to 1.');
    } catch (err) {
        console.error('Error emptying database:', err);
    } finally {
        await pool.end();
    }
}

emptyDatabase();
