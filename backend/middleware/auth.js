const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
            next();
        } catch (error) {
            console.error(error);
            res.status(401).json({ message: 'ไม่ได้รับอนุญาต, token ไม่ถูกต้อง' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'ไม่ได้รับอนุญาต, ไม่พบ token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'ไม่มีสิทธิ์เข้าถึง (Admin only)' });
    }
};

module.exports = { protect, admin };
