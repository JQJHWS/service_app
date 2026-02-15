const express = require('express');
const router = express.Router();
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
    const { page = 1, pageSize = 20 } = req.query;
    
    const total = db.prepare('SELECT COUNT(*) as total FROM messages WHERE user_id = ?').get(req.user.id).total;
    
    const messages = db.prepare(`
        SELECT * FROM messages 
        WHERE user_id = ? 
        ORDER BY created_at DESC 
        LIMIT ? OFFSET ?
    `).all(req.user.id, parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    res.json({
        success: true,
        data: {
            list: messages,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.get('/unread-count', authMiddleware, (req, res) => {
    const count = db.prepare('SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND is_read = 0').get(req.user.id).count;
    res.json({ success: true, data: { count } });
});

router.put('/:id/read', authMiddleware, (req, res) => {
    db.prepare('UPDATE messages SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: '已标记为已读' });
});

router.put('/read-all', authMiddleware, (req, res) => {
    db.prepare('UPDATE messages SET is_read = 1 WHERE user_id = ?').run(req.user.id);
    res.json({ success: true, message: '全部已标记为已读' });
});

router.delete('/:id', authMiddleware, (req, res) => {
    db.prepare('DELETE FROM messages WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ success: true, message: '删除成功' });
});

router.post('/', authMiddleware, (req, res) => {
    const { userId, title, content, type, relatedId } = req.body;
    
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    db.prepare(`
        INSERT INTO messages (user_id, title, content, type, related_id)
        VALUES (?, ?, ?, ?, ?)
    `).run(userId, title, content, type || 'notice', relatedId);
    
    res.json({ success: true, message: '消息发送成功' });
});

module.exports = router;
