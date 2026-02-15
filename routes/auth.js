const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { db } = require('../database/db');
const { authMiddleware, generateToken } = require('../middleware/auth');

router.post('/register', (req, res) => {
    const { username, password, name, idCard, phone, email } = req.body;
    
    if (!username || !password || !name) {
        return res.status(400).json({ 
            success: false, 
            message: '请填写完整信息' 
        });
    }
    
    const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUser) {
        return res.status(400).json({ 
            success: false, 
            message: '用户名已存在' 
        });
    }
    
    const hashedPassword = bcrypt.hashSync(password, 10);
    
    try {
        const result = db.prepare(`
            INSERT INTO users (username, password, name, id_card, phone, email) 
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(username, hashedPassword, name, idCard, phone, email);
        
        const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
        const token = generateToken(user);
        
        res.json({
            success: true,
            message: '注册成功',
            data: {
                token,
                user: {
                    id: user.id,
                    username: user.username,
                    name: user.name,
                    phone: user.phone,
                    email: user.email,
                    role: user.role
                }
            }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: '注册失败，请稍后重试' 
        });
    }
});

router.post('/login', (req, res) => {
    const { username, password } = req.body;
    
    if (!username || !password) {
        return res.status(400).json({ 
            success: false, 
            message: '请输入用户名和密码' 
        });
    }
    
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    
    if (!user) {
        return res.status(401).json({ 
            success: false, 
            message: '用户名或密码错误' 
        });
    }
    
    const isValidPassword = bcrypt.compareSync(password, user.password);
    if (!isValidPassword) {
        return res.status(401).json({ 
            success: false, 
            message: '用户名或密码错误' 
        });
    }
    
    const token = generateToken(user);
    
    res.json({
        success: true,
        message: '登录成功',
        data: {
            token,
            user: {
                id: user.id,
                username: user.username,
                name: user.name,
                phone: user.phone,
                email: user.email,
                avatar: user.avatar,
                role: user.role
            }
        }
    });
});

router.get('/me', authMiddleware, (req, res) => {
    const user = db.prepare('SELECT id, username, name, id_card, phone, email, avatar, role, created_at FROM users WHERE id = ?').get(req.user.id);
    
    if (!user) {
        return res.status(404).json({ 
            success: false, 
            message: '用户不存在' 
        });
    }
    
    res.json({
        success: true,
        data: user
    });
});

router.put('/password', authMiddleware, (req, res) => {
    const { oldPassword, newPassword } = req.body;
    
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    
    if (!bcrypt.compareSync(oldPassword, user.password)) {
        return res.status(400).json({ 
            success: false, 
            message: '原密码错误' 
        });
    }
    
    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(hashedPassword, req.user.id);
    
    res.json({
        success: true,
        message: '密码修改成功'
    });
});

module.exports = router;
