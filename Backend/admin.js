import bcrypt from "bcryptjs";
import pool from './db.js'

async function createAdmin() {
    const hashedPassword = await bcrypt.hash('Jarvis@1234', 10);
    await pool.query(
        'INSERT INTO users (name, email, address, password, role) VALUES (?,?,?,?,?)',
        [
            'Jarvis Administrator',
            'jarvis1234@gmail.com',
            'Headquarters Office, pune',
            hashedPassword,
            'ADMIN',
        ]
    );
    console.log('Admin Created! Login with jarvis1234@gmail.com');
    process.exit();
}

createAdmin();