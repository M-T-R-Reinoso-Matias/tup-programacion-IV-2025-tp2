import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
dotenv.config();


const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || 'admin',
  database: process.env.DB_NAME || 'db-p4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

export default pool;
