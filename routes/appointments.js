const express = require('express');
const router = express.Router();
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
    const { status, page = 1, pageSize = 10 } = req.query;
    
    let sql = `
        SELECT a.*, s.name as service_name
        FROM appointments a
        LEFT JOIN services s ON a.service_id = s.id
        WHERE a.user_id = ?
    `;
    const params = [req.user.id];
    
    if (status && status !== 'all') {
        sql += ' AND a.status = ?';
        params.push(status);
    }
    
    const total = db.prepare(sql.replace('SELECT a.*, s.name as service_name', 'SELECT COUNT(*) as total')).get(...params).total;
    
    sql += ' ORDER BY a.appointment_date DESC, a.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const appointments = db.prepare(sql).all(...params);
    
    res.json({
        success: true,
        data: {
            list: appointments,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.post('/', authMiddleware, (req, res) => {
    const { serviceId, appointmentDate, appointmentTime, location, contactName, contactPhone, remark } = req.body;
    
    const service = db.prepare('SELECT * FROM services WHERE id = ? AND status = 1').get(serviceId);
    if (!service) {
        return res.status(404).json({ success: false, message: '服务不存在' });
    }
    
    const existing = db.prepare(`
        SELECT COUNT(*) as count FROM appointments 
        WHERE service_id = ? AND appointment_date = ? AND appointment_time = ? AND status != 'cancelled'
    `).get(serviceId, appointmentDate, appointmentTime);
    
    if (existing.count >= 10) {
        return res.status(400).json({ success: false, message: '该时段预约已满，请选择其他时段' });
    }
    
    const result = db.prepare(`
        INSERT INTO appointments (user_id, service_id, appointment_date, appointment_time, location, contact_name, contact_phone, remark)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, serviceId, appointmentDate, appointmentTime, location, contactName, contactPhone, remark);
    
    db.prepare(`
        INSERT INTO messages (user_id, title, content, type, related_id)
        VALUES (?, ?, ?, 'reminder', ?)
    `).run(
        req.user.id,
        '预约成功通知',
        `您已成功预约${service.name}，预约时间：${appointmentDate} ${appointmentTime}，请准时到达。`,
        result.lastInsertRowid
    );
    
    res.json({
        success: true,
        message: '预约成功',
        data: { id: result.lastInsertRowid }
    });
});

router.put('/:id/cancel', authMiddleware, (req, res) => {
    const appointment = db.prepare('SELECT * FROM appointments WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    
    if (!appointment) {
        return res.status(404).json({ success: false, message: '预约不存在' });
    }
    
    if (appointment.status === 'cancelled') {
        return res.status(400).json({ success: false, message: '该预约已取消' });
    }
    
    db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(req.params.id);
    
    res.json({ success: true, message: '预约已取消' });
});

router.get('/available-slots', (req, res) => {
    const { serviceId, date } = req.query;
    
    const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
    
    const appointments = db.prepare(`
        SELECT appointment_time, COUNT(*) as count 
        FROM appointments 
        WHERE service_id = ? AND appointment_date = ? AND status != 'cancelled'
        GROUP BY appointment_time
    `).all(serviceId, date);
    
    const bookedSlots = {};
    appointments.forEach(a => {
        bookedSlots[a.appointment_time] = a.count;
    });
    
    const availableSlots = timeSlots.map(time => ({
        time,
        available: (bookedSlots[time] || 0) < 10,
        remaining: 10 - (bookedSlots[time] || 0)
    }));
    
    res.json({ success: true, data: availableSlots });
});

router.get('/admin/all', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { date, status, page = 1, pageSize = 20 } = req.query;
    
    let sql = `
        SELECT a.*, s.name as service_name, u.name as user_name, u.phone as user_phone
        FROM appointments a
        LEFT JOIN services s ON a.service_id = s.id
        LEFT JOIN users u ON a.user_id = u.id
        WHERE 1=1
    `;
    const params = [];
    
    if (date) {
        sql += ' AND a.appointment_date = ?';
        params.push(date);
    }
    
    if (status && status !== 'all') {
        sql += ' AND a.status = ?';
        params.push(status);
    }
    
    const total = db.prepare(sql.replace('SELECT a.*, s.name as service_name, u.name as user_name, u.phone as user_phone', 'SELECT COUNT(*) as total')).get(...params).total;
    
    sql += ' ORDER BY a.appointment_date, a.appointment_time LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const appointments = db.prepare(sql).all(...params);
    
    res.json({
        success: true,
        data: {
            list: appointments,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.put('/admin/:id', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { status } = req.body;
    
    db.prepare('UPDATE appointments SET status = ? WHERE id = ?').run(status, req.params.id);
    
    res.json({ success: true, message: '更新成功' });
});

module.exports = router;
