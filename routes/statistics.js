const express = require('express');
const router = express.Router();
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

router.get('/overview', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const today = new Date().toISOString().split('T')[0];
    const thisMonth = today.substring(0, 7);
    
    const overview = {
        totalUsers: db.prepare('SELECT COUNT(*) as count FROM users WHERE role = "user"').get().count,
        newUsersToday: db.prepare('SELECT COUNT(*) as count FROM users WHERE date(created_at) = ?').get(today).count,
        
        totalApplications: db.prepare('SELECT COUNT(*) as count FROM applications').get().count,
        todayApplications: db.prepare('SELECT COUNT(*) as count FROM applications WHERE date(created_at) = ?').get(today).count,
        pendingApplications: db.prepare("SELECT COUNT(*) as count FROM applications WHERE status = 'pending'").get().count,
        processingApplications: db.prepare("SELECT COUNT(*) as count FROM applications WHERE status = 'processing'").get().count,
        successApplications: db.prepare("SELECT COUNT(*) as count FROM applications WHERE status = 'success'").get().count,
        
        totalAppointments: db.prepare('SELECT COUNT(*) as count FROM appointments').get().count,
        todayAppointments: db.prepare('SELECT COUNT(*) as count FROM appointments WHERE appointment_date = ?').get(today).count,
        
        totalConsultations: db.prepare('SELECT COUNT(*) as count FROM consultations').get().count,
        pendingConsultations: db.prepare("SELECT COUNT(*) as count FROM consultations WHERE status = 'pending'").get().count
    };
    
    res.json({ success: true, data: overview });
});

router.get('/applications-by-category', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const data = db.prepare(`
        SELECT c.name as category_name, COUNT(a.id) as count
        FROM categories c
        LEFT JOIN services s ON c.id = s.category_id
        LEFT JOIN applications a ON s.id = a.service_id
        GROUP BY c.id
        ORDER BY count DESC
    `).all();
    
    res.json({ success: true, data });
});

router.get('/applications-by-status', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const data = db.prepare(`
        SELECT status, COUNT(*) as count
        FROM applications
        GROUP BY status
    `).all();
    
    res.json({ success: true, data });
});

router.get('/daily-applications', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { days = 7 } = req.query;
    
    const data = db.prepare(`
        SELECT date(created_at) as date, COUNT(*) as count
        FROM applications
        WHERE date(created_at) >= date('now', '-' || ? || ' days')
        GROUP BY date(created_at)
        ORDER BY date
    `).all(days);
    
    res.json({ success: true, data });
});

router.get('/hot-services', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { limit = 10 } = req.query;
    
    const data = db.prepare(`
        SELECT s.name, s.icon, s.color, COUNT(a.id) as count
        FROM services s
        LEFT JOIN applications a ON s.id = a.service_id
        GROUP BY s.id
        ORDER BY count DESC
        LIMIT ?
    `).all(limit);
    
    res.json({ success: true, data });
});

router.get('/user-growth', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { days = 30 } = req.query;
    
    const data = db.prepare(`
        SELECT date(created_at) as date, COUNT(*) as count
        FROM users
        WHERE role = 'user' AND date(created_at) >= date('now', '-' || ? || ' days')
        GROUP BY date(created_at)
        ORDER BY date
    `).all(days);
    
    res.json({ success: true, data });
});

module.exports = router;
