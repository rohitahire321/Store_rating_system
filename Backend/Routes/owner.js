import express from 'express';
import pool from '../db.js';
import { verifyToken, authorizeRoles } from '../Middlewares/auth.js';

const router = express.Router();
router.use(verifyToken, authorizeRoles('STORE_OWNER'));

router.get('/dashboard', async (req, res) => {
  try {
    const [stores] = await pool.query('SELECT id, name FROM stores WHERE owner_id = ?', [req.user.id]);
    if (stores.length === 0) {
      return res.json({ storeName: 'No Store Assigned', averageRating: 0, raters: [] });
    }

    const store = stores[0];
    const [[{ averageRating }]] = await pool.query(
      'SELECT ROUND(COALESCE(AVG(rating), 0), 2) AS averageRating FROM ratings WHERE store_id = ?',
      [store.id]
    );

    const [raters] = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON r.user_id = u.id
       WHERE r.store_id = ?`,
      [store.id]
    );

    res.json({ storeName: store.name, averageRating, raters });
  } catch (err) {
    res.status(500).json({ message: 'Error loading owner dashboard', error: err.message });
  }
});

export default router;
