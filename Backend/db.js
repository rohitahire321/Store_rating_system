import mysql from 'mysql2/promise'
import dotenv from 'dotenv'

dotenv.config();

const pool = mysql.createPool({
    user: process.env.DB_USER || 'root',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    allowPublicKeyRetrieval: true,
    ssl: false,
    waitForConnections: true,
    connectionLimit: 10
})

export default pool;