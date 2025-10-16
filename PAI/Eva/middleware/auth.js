const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || "45f8b9d3e0c7a1b4f6e5d8c7a1b4f6e5d8c7a1b4f6e5d8c7a1b4f6e5d8c7a1b4";

const auth = (req, res, next) => {
    const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user;
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

module.exports = auth;