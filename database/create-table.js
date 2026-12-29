require('dotenv').config();
const { pool } = require('../config/db');

async function createTable() {
    const client = await pool.connect();

    const createAdminTable = `
        CREATE TABLE IF NOT EXISTS Admin (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createOrganizationTable = `
        CREATE TABLE IF NOT EXISTS Organization (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            created_by INTEGER NOT NULL REFERENCES Admin(id) ON DELETE RESTRICT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createStoreTable = `
        CREATE TABLE IF NOT EXISTS Store (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(20) NOT NULL,
            created_by INTEGER NOT NULL REFERENCES Admin(id) ON DELETE RESTRICT,
            org_id INTEGER NOT NULL REFERENCES Organization(id) ON DELETE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createApplicantsTable = `
        CREATE TABLE IF NOT EXISTS Applicants (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            phone VARCHAR(20) NOT NULL,
            availability VARCHAR(255) NOT NULL,
            resume VARCHAR(255) NOT NULL,
            applicant_status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
            store_id INTEGER NOT NULL REFERENCES Store(id) ON DELETE CASCADE ON UPDATE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            expired_at TIMESTAMP DEFAULT (CURRENT_TIMESTAMP + INTERVAL '30 days')
        );
    `;

    const createManagersTable = `
        CREATE TABLE IF NOT EXISTS Manager (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            is_store_manager BOOLEAN NOT NULL DEFAULT FALSE,
            department VARCHAR(255) NOT NULL,
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            store_id INTEGER NOT NULL REFERENCES Store(id) ON DELETE CASCADE ON UPDATE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;

    const createAddressTable = `
        CREATE TABLE IF NOT EXISTS Address (
            id SERIAL PRIMARY KEY,
            store_id INTEGER UNIQUE NOT NULL REFERENCES Store(id) ON DELETE CASCADE,
            address_line1 VARCHAR(255) NOT NULL,
            address_line2 VARCHAR(255),
            city VARCHAR(255) NOT NULL,
            state_province VARCHAR(100) NOT NULL,
            country VARCHAR(100) NOT NULL,
            postal_code VARCHAR(20) NOT NULL
        );
    `;
    const createSessionTable = `
    CREATE TABLE IF NOT EXISTS Session (
        id VARCHAR(255) PRIMARY KEY,
        manager_id INTEGER NOT NULL REFERENCES Manager(id) ON DELETE CASCADE,
        refresh_token_hash VARCHAR(255) NOT NULL UNIQUE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
        expired_at TIMESTAMPTZ DEFAULT (CURRENT_TIMESTAMP + INTERVAL '3 days') NOT NULL,
        lastactivity TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP NOT NULL,
        is_revoked BOOLEAN NOT NULL DEFAULT FALSE
    )`

    try {
        await client.query(createAdminTable);
        await client.query(createOrganizationTable);
        await client.query(createStoreTable);
        await client.query(createApplicantsTable);
        await client.query(createManagersTable);
        await client.query(createAddressTable);
        await client.query(createSessionTable);
        console.log('All tables created successfully.');
    } catch (err) {
        console.error('Error creating tables:', err);
    } finally {
        client.release();
    }
}

module.exports = createTable;
