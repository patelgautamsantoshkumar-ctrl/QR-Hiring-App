require('dotenv').config();
const bcrypt = require('bcrypt'); // Remove if you don't use bcrypt yet
const { pool } = require('../config/db'); // Adjust path to your db.js

async function seedDatabase() {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // Hash a test password (e.g., "Password123!")
        const passwordHash = await bcrypt.hash('Password123!', 10);

        // 1. Insert Admin
        const adminRes = await client.query(
            `INSERT INTO Admin (name, email, password_hash)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
             RETURNING id;`,
            ['Super Admin', 'admin@example.com', passwordHash]
        );
        const adminId = adminRes.rows[0].id;

        // 2. Insert Organization (requires adminId)
        const orgRes = await client.query(
            `INSERT INTO Organization (name, email, created_by)
             VALUES ($1, $2, $3)
             ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
             RETURNING id;`,
            ['Acme Retail Corp', 'contact@acmeretail.com', adminId]
        );
        const orgId = orgRes.rows[0].id;

        // 3. Insert Store (requires adminId & orgId)
        const storeRes = await client.query(
            `INSERT INTO Store (name, email, phone, created_by, org_id)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
             RETURNING id;`,
            ['Downtown Store #1', 'store1@acmeretail.com', '555-0100', adminId, orgId]
        );
        const storeId = storeRes.rows[0].id;

        // 4. Insert Store Address (requires storeId)
        await client.query(
            `INSERT INTO Address (store_id, address_line1, city, state_province, country, postal_code)
             VALUES ($1, $2, $3, $4, $5, $6)
             ON CONFLICT (store_id) DO NOTHING;`,
            [storeId, '123 Main Street', 'Toronto', 'ON', 'Canada', 'M5V 2T6']
        );

        // 5. Insert Managers (requires storeId)
        await client.query(
            `INSERT INTO Manager (name, email, password_hash, is_store_manager, department, is_active, store_id)
             VALUES 
                ($1, $2, $3, $4, $5, $6, $7),
                ($8, $9, $3, $10, $11, $6, $7)
             ON CONFLICT (email) DO NOTHING;`,
            [
                'Sarah Jenkins', 'sarah.manager@acmeretail.com', passwordHash, true, 'Operations', true, storeId,
                'Mike Ross', 'mike.dept@acmeretail.com', false, 'Inventory'
            ]
        );

        // 6. Insert Dummy Applicant (requires storeId)
        await client.query(
            `INSERT INTO Applicants (name, email, phone, availability, resume, applicant_status, store_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7);`,
            ['Jordan Lee', 'jordan.applicant@gmail.com', '555-0199', 'Full-time / Weekends', 'https://example.com/resume.pdf', 'PENDING', storeId]
        );

        await client.query('COMMIT');
        console.log('Dummy data inserted successfully!');
        console.log('Test Manager Login -> Email: sarah.manager@acmeretail.com | Password: Password123!');
    } catch (err) {
        await client.query('ROLLBACK');
        console.error('Error seeding database:', err);
    } finally {
        client.release();
        await pool.end();
    }
}

seedDatabase();
