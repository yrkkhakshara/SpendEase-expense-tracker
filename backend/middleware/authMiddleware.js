const jwt = require('jsonwebtoken');
const User = require('../models/User'); 

exports.protect = async (req, res, next) => {
    let token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        console.log('❌ No token provided in request');
        return res.status(401).json({ message: 'No token provided, authorization denied' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('✅ Token decoded successfully:', decoded);
        
        // Mock user for testing (since we're not using real database)
        req.user = {
            _id: decoded.id,
            email: decoded.email,
            fullName: decoded.fullName || 'Test User'
        };
        
        console.log('✅ Mock user set:', req.user);
        next();
        
        // Original database lookup commented out for mock system
        /*
        req.user = await User.findById(decoded.id).select('-password');
        if (!req.user) {
            return res.status(401).json({ message: 'User not found' });
        }
        next();
        */
    } catch (err) {
        console.log('❌ Token verification failed:', err.message);
        return res.status(401).json({ message: 'Token is not valid' });
    }
};

