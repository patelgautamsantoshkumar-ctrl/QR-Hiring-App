require('dotenv').config();
const { getClient } = require('../util');


async function createTable() {
    const client = await getClient();
    const createAdminTable = `
        CREATE TABLE IF NOT EXISTS Admin (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    `;




    const createOrganizationTable = `
        CREATE TABLE IF NOT EXISTS Organization (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) UNIQUE NOT NULL,
          Created_bY INTEGER NOT NULL REFERENCES Admin(id) ,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
  `;



    const createApplicantsTable = `
        CREATE TABLE IF NOT EXISTS Applicants (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone VARCHAR(20) NOT NULL,
            avability VARCHAR(255) NOT NULL,
            resume VARCHAR(255) NOT NULL,
            applicant_status VARCHAR(255) NOT NULL,
            store_id INTEGER NOT NULL  REFERENCES Store(id) ON DELETE CASCADE ON UPDATE CASCADE,
            expired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
  `;


    const createStoreTable = `
        CREATE TABLE IF NOT EXISTS Store(
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            phone INTEGER NOT NULL,
            created_by INTEGER NOT NULL REFERENCES Admin(id) ON DELETE CASCADE ON UPDATE CASCADE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            org_id INTEGER NOT NULL REFERENCES Organization(id)  ON DELETE CASCADE
        );
  `;



    const createManagersTable = `
        CREATE TABLE IF NOT EXISTS Manager (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            is_store_manager BOOLEAN NOT NULL DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            department VARCHAR(255) NOT NULL,
            is_active BOOLEAN NOT NULL DEFAULT TRUE,
            store_id INTEGER NOT NULL REFERENCES Store(id)  ON DELETE CASCADE ON UPDATE CASCADE
        );
  `;

    const createAddressTable = `
    CREATE TABLE IF NOT EXISTS Address (
        id SERIAL PRIMARY KEY,
        store_id INTEGER NOT NULL REFERENCES Store(id) ON DELETE CASCADE,
        address_line1 VARCHAR(255) NOT NULL,
        address_line2 VARCHAR(255),
        city VARCHAR(255) NOT NULL,
        state VARCHAR(255) NOT NULL,
        provance VARCHAR(255) NOT NULL,
        country VARCHAR(255) NOT NULL,
        postal_code VARCHAR(255) NOT NULL
        
    )`;

    try {
        await client.query(createAdminTable);
        await client.query(createOrganizationTable);
        await client.query(createStoreTable);
        await client.query(createApplicantsTable);
        await client.query(createManagersTable);
        await client.query(createAddressTable);
        console.log('All tables created successfully.');
    } catch (err) {
        console.error('Error creating tables:', err);
    } finally {
        await client.end();
    }

}

module.exports = createTable;