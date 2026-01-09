const mysql = require('mysql2');
require('dotenv').config();

// Create connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'eye2eye_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Additional options for better performance and security

  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Export promise-based connection
module.exports = pool.promise();