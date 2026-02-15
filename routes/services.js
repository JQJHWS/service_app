const express = require('express');
const router = express.Router();
const { db } = require('../database/db');

router.get('/categories', (req, res) => {
    const categories = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
    res.json({ success: true, data: categories });
});

router.get('/', (req, res) => {
    const { category, keyword, hot, page = 1, pageSize = 20 } = req.query;
    
    let sql = `
        SELECT s.*, c.name as category_name, c.code as category_code
        FROM services s
        LEFT JOIN categories c ON s.category_id = c.id
        WHERE s.status = 1
    `;
    const params = [];
    
    if (category && category !== 'all') {
        sql += ' AND c.code = ?';
        params.push(category);
    }
    
    if (keyword) {
        sql += ' AND (s.name LIKE ? OR s.description LIKE ?)';
        params.push(`%${keyword}%`, `%${keyword}%`);
    }
    
    if (hot === 'true') {
        sql += ' AND s.is_hot = 1';
    }
    
    const countSql = sql.replace('SELECT s.*, c.name as category_name, c.code as category_code', 'SELECT COUNT(*) as total');
    const total = db.prepare(countSql).get(...params).total;
    
    sql += ' ORDER BY s.sort_order, s.id LIMIT ? OFFSET ?';
    params.push(parseInt(pageSize), (parseInt(page) - 1) * parseInt(pageSize));
    
    const services = db.prepare(sql).all(...params);
    
    services.forEach(service => {
        if (service.materials) {
            service.materials = JSON.parse(service.materials);
        }
    });
    
    res.json({
        success: true,
        data: {
            list: services,
            total,
            page: parseInt(page),
            pageSize: parseInt(pageSize)
        }
    });
});

router.get('/hot', (req, res) => {
    const services = db.prepare(`
        SELECT s.*, c.name as category_name
        FROM services s
        LEFT JOIN categories c ON s.category_id = c.id
        WHERE s.status = 1 AND s.is_hot = 1
        ORDER BY s.sort_order
        LIMIT 10
    `).all();
    
    services.forEach(service => {
        if (service.materials) {
            service.materials = JSON.parse(service.materials);
        }
    });
    
    res.json({ success: true, data: services });
});

router.get('/:id', (req, res) => {
    const service = db.prepare(`
        SELECT s.*, c.name as category_name, c.code as category_code
        FROM services s
        LEFT JOIN categories c ON s.category_id = c.id
        WHERE s.id = ?
    `).get(req.params.id);
    
    if (!service) {
        return res.status(404).json({ 
            success: false, 
            message: '服务不存在' 
        });
    }
    
    if (service.materials) {
        service.materials = JSON.parse(service.materials);
    }
    
    res.json({ success: true, data: service });
});

module.exports = router;
