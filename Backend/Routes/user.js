import express from 'express';
import pool from '../db.js';
import { verifyToken, authorizeRoles } from '../Middlewares/auth.js';

const router = express.Router();
router.use(verifyToken, authorizeRoles('USER'));

// Get all stores with overall rating & logged-in user's rating
router.get('/stores', async (req, res) => {
  try {
    const { name = '', address = '' } = req.query;
    const [stores] = await pool.query(
      `SELECT s.id, s.name, s.address,
              ROUND(COALESCE(AVG(r.rating), 0), 2) AS overall_rating,
              ur.rating AS user_rating
       FROM stores s
       LEFT JOIN ratings r ON s.id = r.store_id
       LEFT JOIN ratings ur ON s.id = ur.store_id AND ur.user_id = ?
       WHERE s.name LIKE ? AND s.address LIKE ?
       GROUP BY s.id, ur.rating`,
      [req.user.id, `%${name}%`, `%${address}%`]
    );
    res.json(stores);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stores', error: err.message });
  }
});

// Submit or modify rating (1-5)
router.post('/ratings', async (req, res) => {
  try {
    const { store_id, rating } = req.body;
    const numRating = Number(rating);
    if (!store_id || numRating < 1 || numRating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5.' });
    }

    await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
      [req.user.id, store_id, numRating]
    );
    res.json({ message: 'Rating submitted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting rating', error: err.message });
  }
});

export default router;
