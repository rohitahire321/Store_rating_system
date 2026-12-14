import jwt from 'jsonwebtoken';

//Verify if a user logged in using a valid JWT
const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer ')){
        return res.status(401).json({ message: 'Access denied. No token provided.'});
    }

    const token = authHeader.split(' ')[1];
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; //It will attach {id, role} to the req
        next();
    }
    catch(err){
        return res.status(401).json({ message: 'Invalid or Expired Token.'});
    }
};

//Restrict route to specific roles like ADMIN.
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if(!req.user || !allowedRoles.includes(req.user.role)){
            return res.status(403).json({ message: 'Forbidden: Insufficient Permissions.'});
        }
        next();
    };
};

export {verifyToken, authorizeRoles};