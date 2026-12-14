import express from 'express';
import bcrypt from 'bcryptjs';
import pool from '../db.js';
import { verifyToken, authorizeRoles } from '../Middlewares/auth.js';
import validator from 'validator';

const router = express.Router();
router.use(verifyToken, authorizeRoles('ADMIN'));

// Dashboard counts
router.get('/dashboard', async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) AS totalUsers FROM users');
    const [[{ totalStores }]] = await pool.query('SELECT COUNT(*) AS totalStores FROM stores');
    const [[{ totalRatings }]] = await pool.query('SELECT COUNT(*) AS totalRatings FROM ratings');
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
});

// Add new user (ADMIN, USER, or STORE_OWNER)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    if (!name || name.trim().length < 20 || name.trim().length > 60) {
      return res.status(400).json({ message: 'Name must be 20 to 60 characters.' });
    }
    if (!email || !validator.isEmail(email.trim())) {
      return res.status(400).json({ message: 'Invalid email address.' });
    }
    if (address && address.length > 400) {
      return res.status(400).json({ message: 'Address max 400 characters.' });
    }
    const validRoles = ['ADMIN', 'USER', 'STORE_OWNER'];
    const userRole = validRoles.includes(role) ? role : 'USER';

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.query(
      'INSERT INTO users (name, email, address, password, role) VALUES (?, ?, ?, ?, ?)',
      [name.trim(), email.toLowerCase(), address || '', hashedPassword, userRole]
    );
    res.status(201).json({ message: 'User created successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.code === 'ER_DUP_ENTRY' ? 'Email already exists.' : err.message });
  }
});

// Add new store
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;
    if (!name || name.trim().length < 20 || name.trim().length > 60) {
      return res.status(400).json({ message: 'Store name must be 20 to 60 characters.' });
    }
    if (!email || !validator.isEmail(email.trim())) {
      return res.status(400).json({ message: 'Invalid store email.' });
    }
    if (!address || address.length > 400) {
      return res.status(400).json({ message: 'Address is required (max 400 chars).' });
    }

    await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name.trim(), email.toLowerCase(), address, owner_id || null]
    );
    res.status(201).json({ message: 'Store added successfully.' });
  } catch (err) {
    res.status(500).json({ message: err.code === 'ER_DUP_ENTRY' ? 'Store email already exists.' : err.message });
  }
});

// List users with filters & Store Owner rating
router.get('/users', async (req, res) => {
  try {
    const { name = '', email = '', address = '', role = '' } = req.query;
    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role,
             ROUND(AVG(r.rating), 2) AS rating
      FROM users u
      LEFT JOIN stores s ON u.id = s.owner_id
      LEFT JOIN ratings r ON s.id = r.store_id
      WHERE u.name LIKE ? AND u.email LIKE ? AND COALESCE(u.address, '') LIKE ?
    `;
    const params = [`%${name}%`, `%${email}%`, `%${address}%`];

    if (role) {
      query += ' AND u.role = ?';
      params.push(role);
    }
    query += ' GROUP BY u.id';

    const [users] = await pool.query(query, params);
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching users', error: err.message });
  }
});

// List stores with filters & average rating
router.get('/stores', async (req, res) => {
  try {
    const { name = '', email = '', address = '' } = req.query;
    const [stores] = await pool.query(
      `SELECT s.id, s.name, s.email, s.address,
              ROUND(COALESCE(AVG(r.rating), 0), 2) AS rating
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       WHERE s.name LIKE ? AND s.email LIKE ? AND s.address LIKE ?
       GROUP BY s.id`,
      [`%${name}%`, `%${email}%`, `%${address}%`]
    );
    res.json(stores);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stores', error: err.message });
  }
});

export default router;
