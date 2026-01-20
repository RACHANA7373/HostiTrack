const mysql = require('mysql2');
require('dotenv').config();

// Create a 'Pool' (a group of connections for better speed)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Use .promise() so we can use modern async/await in index.js
const db = pool.promise();

// Check the connection
pool.getConnection((err, connection) => {
  if (err) {
    console.error("❌ Database connection error:", err.message);
  } else {
    console.log("✅ MySQL Bridge is Open!");
    connection.release(); // release it back to the pool
  }
});

module.exports = db;