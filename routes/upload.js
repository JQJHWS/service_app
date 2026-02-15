const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../database/db');
const { authMiddleware } = require('../middleware/auth');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads'));
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuidv4()}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('不支持的文件类型'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }
});

router.post('/', authMiddleware, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: '请选择文件' });
    }
    
    const result = db.prepare(`
        INSERT INTO files (filename, original_name, mimetype, size, path, uploader_id)
        VALUES (?, ?, ?, ?, ?, ?)
    `).run(
        req.file.filename,
        req.file.originalname,
        req.file.mimetype,
        req.file.size,
        req.file.path,
        req.user.id
    );
    
    res.json({
        success: true,
        message: '上传成功',
        data: {
            id: result.lastInsertRowid,
            filename: req.file.filename,
            originalName: req.file.originalname,
            url: `/uploads/${req.file.filename}`
        }
    });
});

router.post('/multiple', authMiddleware, upload.array('files', 5), (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ success: false, message: '请选择文件' });
    }
    
    const files = req.files.map(file => {
        const result = db.prepare(`
            INSERT INTO files (filename, original_name, mimetype, size, path, uploader_id)
            VALUES (?, ?, ?, ?, ?, ?)
        `).run(
            file.filename,
            file.originalname,
            file.mimetype,
            file.size,
            file.path,
            req.user.id
        );
        
        return {
            id: result.lastInsertRowid,
            filename: file.filename,
            originalName: file.originalname,
            url: `/uploads/${file.filename}`
        };
    });
    
    res.json({
        success: true,
        message: '上传成功',
        data: files
    });
});

router.delete('/:id', authMiddleware, (req, res) => {
    const file = db.prepare('SELECT * FROM files WHERE id = ? AND uploader_id = ?').get(req.params.id, req.user.id);
    
    if (!file) {
        return res.status(404).json({ success: false, message: '文件不存在' });
    }
    
    const fs = require('fs');
    if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
    }
    
    db.prepare('DELETE FROM files WHERE id = ?').run(req.params.id);
    
    res.json({ success: true, message: '删除成功' });
});

module.exports = router;
