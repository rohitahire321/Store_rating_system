import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pool from './db.js'
import authRoutes from './Routes/auth.js'
import adminRoutes from './Routes/admin.js'
import userRoutes from './Routes/user.js'
import ownerRoutes from './Routes/owner.js'

dotenv.config();

const PORT = process.env.PORT || 8000

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);

pool.getConnection()
    .then((connection) => {
        console.log('Mysql Database is Successfully Connected!');
        connection.release();
        app.listen(PORT, () => {
            console.log(`Connection establish with Port no. ${PORT}`);
        });
    })
    .catch((err) => {
        console.log("Error : ", err.message);
    })