const jwt = require('jsonwebtoken');

const JWT_SECRET = 'government_service_platform_secret_key_2024';

const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: '请先登录' 
        });
    }
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: '登录已过期，请重新登录' 
        });
    }
};

const adminMiddleware = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: '无权限访问' 
        });
    }
    next();
};

const generateToken = (user) => {
    return jwt.sign(
        { 
            id: user.id, 
            username: user.username, 
            name: user.name, 
            role: user.role 
        },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
};

module.exports = { authMiddleware, adminMiddleware, generateToken, JWT_SECRET };
