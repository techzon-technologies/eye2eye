require('dotenv').config();
const mysql = require('mysql2/promise');

async function debugDatabase() {
    console.log('Connecting to database...');
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            port: process.env.DB_PORT
        });
        console.log('Connected!');

        // List tables
        console.log('Listing tables...');
        const [tables] = await connection.execute('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));

        // Check Customers
        if (tables.some(t => Object.values(t)[0] === 'customers')) {
            console.log('Querying customers...');
            try {
                const [rows] = await connection.execute('SELECT * FROM customers LIMIT 1');
                console.log('Customers query successful. Rows:', rows.length);
            } catch (err) {
                console.error('Error querying customers:', err.message);
            }
        } else {
            console.error('Table "customers" does not exist!');
        }

        await connection.end();
    } catch (err) {
        console.error('Database error:', err);
    }
}

debugDatabase();
