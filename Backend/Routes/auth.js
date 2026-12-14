import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../db.js';
import { verifyToken as vT } from '../Middlewares/auth.js';
import validator from 'validator';

const router = express.Router();

const isValidPassword = (password) => {
    if(typeof password !== 'string') return false;
    if(password.length < 8 || password.length > 16) return false;

    let hasUpper = false;
    let hasSpecial = false;
    const specialChars = "!@#$%^&*()_+-=[]{}|;':\",./<>?`~";

    for (const char of password){
        if(char >= 'A' && char <= 'Z'){
            hasUpper = true;
        }
        else if(specialChars.includes(char)){
            hasSpecial = true;
        }
    }

    return hasSpecial && hasUpper;
}

//Validation
const validateUserInput = ({ name, email, address, password }) => {
    if(!name || typeof name !== 'string' || name.trim().length < 20 || name.trim().length > 60){
        return 'Name must be between 20 to 60 Characters.';
    }

    if(!email || typeof email !== 'string' || !validator.isEmail(email.trim())){
        return 'Please enter a valid email address';
    }

    if(address && (typeof address !== 'string' || address.length > 400)){
        return 'Address Cannot exceed 400 characters';
    }
    if(!password || !isValidPassword(password)){
        return 'Password must be 8-16 characters with at least one upper case letter and one special character.';
    }
    return null;
};

//Normal user SIgnup

router.post('/signup', async(req, res) => {
    try{
        const { name, email, password, address} = req.body;
        const error = validateUserInput( {name,email,address,password});
        if(error) return res.status(400).json( {message: error});

        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if(existing.length > 0){
            return res.status(400).json({ message: 'Email is Already Registered. '});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.query(
            'INSERT INTO users (name, email, address, password, role) VALUES (?,?,?,?,?)',
            [name.trim(), email.toLowerCase(), address || '', hashedPassword, 'USER']
        );
        res.status(201).json({message: 'Registration Successfull! Please log in.'});
    }
    catch(err){
        res.status(500).json({ message: 'Server error during signup.', error: err.message})
    }
});

//Single login for all roles
router.post('/login', async (req, res) => {
    try{
        const { email, password} = req.body;
        if(!email || !password){
            return res.status(400).json({ message: 'Email and password are required.'});
        }

        const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
        if(users.length === 0){
            return res.status(401).json({ message: 'Invalid email or password.'});
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(401).json({ message: 'Wrong Email or Password'});
        }

        const token = jwt.sign(
            {id: user.id, role: user.role},
            process.env.JWT_SECRET,
            {expiresIn: '1d'}
        );

        res.json({ 
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
        });
    }
    catch(err){
        res.status(500).json({message: 'Server error During Login.', error: err.message});
    }
});

//Update Password for logged in users and store owners
router.put('/update-password', vT, async (req, res) => {
    try{
        const {currentPassword, newPassword} = req.body;
        if(!newPassword|| !currentPassword || typeof newPassword !== 'string' || !isValidPassword(newPassword)){
            return res.status(400).json({ message: 'New Password must be atleast 8 to 16 characters long.'});
        }

        const [users] = await pool.query('SELECT password FROM users WHERE id = ?', [req.user.id])
        const isMatch = await bcrypt.compare(currentPassword, users[0].password);
        if(!isMatch){
            return res.status(400).json( {message : 'Current Password is Incorrect'});
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, req.user.id]);

        res.json({ message: 'Password Updated Successfully.' });
    }
    catch(err){
        return res.status(500).json({ message: 'Server Error to update Password', error: err.message});
    }
});

export default router;