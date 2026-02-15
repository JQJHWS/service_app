const express = require('express');
const router = express.Router();
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

router.get('/profile', authMiddleware, (req, res) => {
    const user = db.prepare('SELECT id, username, name, id_card, phone, email, avatar, role, created_at FROM users WHERE id = ?').get(req.user.id);
    
    if (!user) {
        return res.status(404).json({ success: false, message: '用户不存在' });
    }
    
    const stats = {
        totalApplications: db.prepare('SELECT COUNT(*) as count FROM applications WHERE user_id = ?').get(req.user.id).count,
        successApplications: db.prepare("SELECT COUNT(*) as count FROM applications WHERE user_id = ? AND status = 'success'").get(req.user.id).count,
        processingApplications: db.prepare("SELECT COUNT(*) as count FROM applications WHERE user_id = ? AND status IN ('pending', 'processing')").get(req.user.id).count,
        totalAppointments: db.prepare('SELECT COUNT(*) as count FROM appointments WHERE user_id = ?').get(req.user.id).count,
        unreadMessages: db.prepare('SELECT COUNT(*) as count FROM messages WHERE user_id = ? AND is_read = 0').get(req.user.id).count
    };
    
    res.json({ success: true, data: { ...user, stats } });
});

router.put('/profile', authMiddleware, (req, res) => {
    const { name, phone, email } = req.body;
    
    db.prepare('UPDATE users SET name = ?, phone = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(name, phone, email, req.user.id);
    
    res.json({ success: true, message: '更新成功' });
});

router.get('/reviews', authMiddleware, (req, res) => {
    const reviews = db.prepare(`
        SELECT r.*, s.name as service_name, a.id as application_id
        FROM reviews r
        LEFT JOIN services s ON r.service_id = s.id
        LEFT JOIN applications a ON r.application_id = a.id
        WHERE r.user_id = ?
        ORDER BY r.created_at DESC
    `).all(req.user.id);
    
    res.json({ success: true, data: reviews });
});

router.post('/reviews', authMiddleware, (req, res) => {
    const { serviceId, applicationId, rating, content } = req.body;
    
    if (rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: '评分必须在1-5之间' });
    }
    
    if (applicationId) {
        const existing = db.prepare('SELECT id FROM reviews WHERE application_id = ?').get(applicationId);
        if (existing) {
            return res.status(400).json({ success: false, message: '该办件已评价' });
        }
        
        const application = db.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ? AND status = ?')
            .get(applicationId, req.user.id, 'success');
        if (!application) {
            return res.status(400).json({ success: false, message: '无法评价该办件' });
        }
    }
    
    db.prepare(`
        INSERT INTO reviews (user_id, service_id, application_id, rating, content)
        VALUES (?, ?, ?, ?, ?)
    `).run(req.user.id, serviceId, applicationId, rating, content);
    
    res.json({ success: true, message: '评价成功' });
});

router.get('/consultations', authMiddleware, (req, res) => {
    const consultations = db.prepare(`
        SELECT c.*, s.name as service_name
        FROM consultations c
        LEFT JOIN services s ON c.service_id = s.id
        WHERE c.user_id = ?
        ORDER BY c.created_at DESC
    `).all(req.user.id);
    
    res.json({ success: true, data: consultations });
});

router.post('/consultations', authMiddleware, (req, res) => {
    const { serviceId, title, content } = req.body;
    
    if (!title || !content) {
        return res.status(400).json({ success: false, message: '请填写标题和内容' });
    }
    
    const result = db.prepare(`
        INSERT INTO consultations (user_id, service_id, title, content)
        VALUES (?, ?, ?, ?)
    `).run(req.user.id, serviceId, title, content);
    
    res.json({ success: true, message: '提交成功', data: { id: result.lastInsertRowid } });
});

router.get('/centers', (req, res) => {
    const centers = db.prepare('SELECT * FROM service_centers WHERE status = 1').all();
    res.json({ success: true, data: centers });
});

router.get('/banners', (req, res) => {
    const banners = db.prepare('SELECT * FROM banners WHERE status = 1 ORDER BY sort_order').all();
    res.json({ success: true, data: banners });
});

router.get('/notices', (req, res) => {
    const { page = 1, pageSize = 10 } = req.query;
    
    const total = db.prepare('SELECT COUNT(*) as total FROM notices WHERE status = 1').get().total;
    
    const notices = db.prepare(`
        SELECT * FROM notices 
        WHERE status = 1 
        ORDER BY publish_date DESC 
        LIMIT ? OFFSET ?
    `).all(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    res.json({
        success: true,
        data: {
            list: notices,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.get('/notices/:id', (req, res) => {
    const notice = db.prepare('SELECT * FROM notices WHERE id = ? AND status = 1').get(req.params.id);
    
    if (!notice) {
        return res.status(404).json({ success: false, message: '公告不存在' });
    }
    
    res.json({ success: true, data: notice });
});

module.exports = router;
