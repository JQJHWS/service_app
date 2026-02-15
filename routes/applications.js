const express = require('express');
const router = express.Router();
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, (req, res) => {
    const { status, page = 1, pageSize = 10 } = req.query;
    
    let sql = `
        SELECT a.*, s.name as service_name, s.icon, s.color
        FROM applications a
        LEFT JOIN services s ON a.service_id = s.id
        WHERE a.user_id = ?
    `;
    const params = [req.user.id];
    
    if (status && status !== 'all') {
        sql += ' AND a.status = ?';
        params.push(status);
    }
    
    const countSql = sql.replace('SELECT a.*, s.name as service_name, s.icon, s.color', 'SELECT COUNT(*) as total');
    const total = db.prepare(countSql).get(...params).total;
    
    sql += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const applications = db.prepare(sql).all(...params);
    
    applications.forEach(app => {
        if (app.form_data) app.form_data = JSON.parse(app.form_data);
        if (app.materials) app.materials = JSON.parse(app.materials);
    });
    
    res.json({
        success: true,
        data: {
            list: applications,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.get('/:id', authMiddleware, (req, res) => {
    const application = db.prepare(`
        SELECT a.*, s.name as service_name, s.description, s.materials as service_materials, s.duration, s.fee, s.icon, s.color
        FROM applications a
        LEFT JOIN services s ON a.service_id = s.id
        WHERE a.id = ? AND a.user_id = ?
    `).get(req.params.id, req.user.id);
    
    if (!application) {
        return res.status(404).json({ 
            success: false, 
            message: '申请不存在' 
        });
    }
    
    if (application.form_data) application.form_data = JSON.parse(application.form_data);
    if (application.materials) application.materials = JSON.parse(application.materials);
    if (application.service_materials) application.service_materials = JSON.parse(application.service_materials);
    
    const logs = db.prepare(`
        SELECT * FROM application_logs 
        WHERE application_id = ? 
        ORDER BY created_at
    `).all(req.params.id);
    
    application.logs = logs;
    
    res.json({ success: true, data: application });
});

router.post('/', authMiddleware, (req, res) => {
    const { serviceId, formData, materials, remark } = req.body;
    
    const service = db.prepare('SELECT * FROM services WHERE id = ? AND status = 1').get(serviceId);
    if (!service) {
        return res.status(404).json({ 
            success: false, 
            message: '服务不存在' 
        });
    }
    
    try {
        const result = db.prepare(`
            INSERT INTO applications (user_id, service_id, status, progress, current_step, form_data, materials, remark)
            VALUES (?, ?, 'pending', 10, '已提交', ?, ?, ?)
        `).run(
            req.user.id,
            serviceId,
            JSON.stringify(formData || {}),
            JSON.stringify(materials || []),
            remark
        );
        
        db.prepare(`
            INSERT INTO application_logs (application_id, status, operator, remark)
            VALUES (?, 'pending', '系统', '申请已提交')
        `).run(result.lastInsertRowid);
        
        db.prepare(`
            INSERT INTO messages (user_id, title, content, type, related_id)
            VALUES (?, ?, ?, 'progress', ?)
        `).run(
            req.user.id,
            `${service.name}申请已提交`,
            `您的${service.name}申请已成功提交，工作人员将在1-3个工作日内审核。`,
            result.lastInsertRowid
        );
        
        res.json({
            success: true,
            message: '申请提交成功',
            data: { id: result.lastInsertRowid }
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: '申请提交失败' 
        });
    }
});

router.put('/:id/cancel', authMiddleware, (req, res) => {
    const application = db.prepare('SELECT * FROM applications WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    
    if (!application) {
        return res.status(404).json({ 
            success: false, 
            message: '申请不存在' 
        });
    }
    
    if (application.status !== 'pending') {
        return res.status(400).json({ 
            success: false, 
            message: '当前状态无法取消' 
        });
    }
    
    db.prepare("UPDATE applications SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(req.params.id);
    
    db.prepare(`
        INSERT INTO application_logs (application_id, status, operator, remark)
        VALUES (?, 'cancelled', '用户', '用户取消申请')
    `).run(req.params.id);
    
    res.json({
        success: true,
        message: '申请已取消'
    });
});

router.get('/admin/all', authMiddleware, (req, res) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: '无权限' });
    }
    
    const { status, keyword, page = 1, pageSize = 20 } = req.query;
    
    let sql = `
        SELECT a.*, s.name as service_name, u.name as user_name, u.phone as user_phone
        FROM applications a
        LEFT JOIN services s ON a.service_id = s.id
        LEFT JOIN users u ON a.user_id = u.id
        WHERE 1=1
    `;
    const params = [];
    
    if (status && status !== 'all') {
        sql += ' AND a.status = ?';
        params.push(status);
    }
    
    if (keyword) {
        sql += ' AND (s.name LIKE ? OR u.name LIKE ?)';
        params.push(`%${keyword}%`, `%${keyword}%`);
    }
    
    const countSql = sql.replace('SELECT a.*, s.name as service_name, u.name as user_name, u.phone as user_phone', 'SELECT COUNT(*) as total');
    const total = db.prepare(countSql).get(...params).total;
    
    sql += ' ORDER BY a.created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const applications = db.prepare(sql).all(...params);
    
    res.json({
        success: true,
        data: {
            list: applications,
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
    
    const { status, progress, currentStep, remark } = req.body;
    
    const application = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
    if (!application) {
        return res.status(404).json({ success: false, message: '申请不存在' });
    }
    
    db.prepare(`
        UPDATE applications 
        SET status = ?, progress = ?, current_step = ?, updated_at = CURRENT_TIMESTAMP,
            completed_at = CASE WHEN ? = 'success' THEN CURRENT_TIMESTAMP ELSE completed_at END
        WHERE id = ?
    `).run(status, progress, currentStep, status, req.params.id);
    
    db.prepare(`
        INSERT INTO application_logs (application_id, status, operator, remark)
        VALUES (?, ?, ?, ?)
    `).run(req.params.id, status, req.user.name, remark || `状态更新为: ${currentStep}`);
    
    if (status !== application.status) {
        const statusMessages = {
            processing: '您的申请正在审核处理中',
            success: '您的申请已办理完成',
            rejected: '您的申请已被驳回'
        };
        
        db.prepare(`
            INSERT INTO messages (user_id, title, content, type, related_id)
            VALUES (?, ?, ?, 'progress', ?)
        `).run(
            application.user_id,
            `办件进度更新`,
            `${statusMessages[status] || '您的申请状态已更新'}，当前进度: ${currentStep}`,
            req.params.id
        );
    }
    
    res.json({ success: true, message: '更新成功' });
});

module.exports = router;
