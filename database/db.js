const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../data/database.sqlite');
let db = null;

const initDatabase = async () => {
    const SQL = await initSqlJs();
    
    if (fs.existsSync(dbPath)) {
        const fileBuffer = fs.readFileSync(dbPath);
        db = new SQL.Database(fileBuffer);
    } else {
        db = new SQL.Database();
    }
    
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            name TEXT NOT NULL,
            id_card TEXT UNIQUE,
            phone TEXT,
            email TEXT,
            avatar TEXT,
            role TEXT DEFAULT 'user',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            icon TEXT,
            sort_order INTEGER DEFAULT 0
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            category_id INTEGER,
            description TEXT,
            materials TEXT,
            duration TEXT,
            fee TEXT,
            icon TEXT,
            color TEXT,
            is_hot INTEGER DEFAULT 0,
            sort_order INTEGER DEFAULT 0,
            status INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_id) REFERENCES categories(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            service_id INTEGER NOT NULL,
            status TEXT DEFAULT 'pending',
            progress INTEGER DEFAULT 0,
            current_step TEXT,
            form_data TEXT,
            materials TEXT,
            remark TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            completed_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (service_id) REFERENCES services(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS application_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            application_id INTEGER NOT NULL,
            status TEXT,
            operator TEXT,
            remark TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (application_id) REFERENCES applications(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            type TEXT DEFAULT 'notice',
            is_read INTEGER DEFAULT 0,
            related_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            service_id INTEGER NOT NULL,
            appointment_date TEXT NOT NULL,
            appointment_time TEXT NOT NULL,
            location TEXT,
            status TEXT DEFAULT 'pending',
            contact_name TEXT,
            contact_phone TEXT,
            remark TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (service_id) REFERENCES services(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            service_id INTEGER,
            application_id INTEGER,
            rating INTEGER NOT NULL,
            content TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (service_id) REFERENCES services(id),
            FOREIGN KEY (application_id) REFERENCES applications(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS consultations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL,
            service_id INTEGER,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            reply TEXT,
            reply_by TEXT,
            status TEXT DEFAULT 'pending',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            replied_at DATETIME,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (service_id) REFERENCES services(id)
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS banners (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            image_url TEXT,
            link_url TEXT,
            sort_order INTEGER DEFAULT 0,
            status INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS notices (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT,
            type TEXT DEFAULT 'notice',
            publisher TEXT,
            publish_date TEXT,
            status INTEGER DEFAULT 1,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS service_centers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            address TEXT,
            phone TEXT,
            working_hours TEXT,
            longitude REAL,
            latitude REAL,
            status INTEGER DEFAULT 1
        )
    `);
    
    db.run(`
        CREATE TABLE IF NOT EXISTS files (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            original_name TEXT,
            mimetype TEXT,
            size INTEGER,
            path TEXT,
            uploader_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (uploader_id) REFERENCES users(id)
        )
    `);
    
    seedData();
    saveDatabase();
    
    console.log('数据库初始化完成');
};

const seedData = () => {
    const result = db.exec("SELECT COUNT(*) as count FROM users");
    if (result.length > 0 && result[0].values[0][0] > 0) return;
    
    const hashedPassword = bcrypt.hashSync('123456', 10);
    
    db.run(`INSERT INTO users (username, password, name, id_card, phone, email, role) VALUES ('admin', ?, '系统管理员', '110101199001011111', '13800000000', 'admin@gov.cn', 'admin')`, [hashedPassword]);
    db.run(`INSERT INTO users (username, password, name, id_card, phone, email, role) VALUES ('zhangsan', ?, '张三', '110101199001012345', '13888888888', 'zhangsan@example.com', 'user')`, [hashedPassword]);
    db.run(`INSERT INTO users (username, password, name, id_card, phone, email, role) VALUES ('lisi', ?, '李四', '110101199002022345', '13999999999', 'lisi@example.com', 'user')`, [hashedPassword]);
    
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('identity', '身份户籍', 'fa-id-card', 1)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('social', '社保就业', 'fa-shield-alt', 2)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('housing', '住房保障', 'fa-home', 3)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('transport', '交通出行', 'fa-car', 4)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('health', '医疗卫生', 'fa-hospital', 5)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('education', '教育培训', 'fa-graduation-cap', 6)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('business', '企业服务', 'fa-building', 7)`);
    db.run(`INSERT INTO categories (code, name, icon, sort_order) VALUES ('legal', '法律服务', 'fa-gavel', 8)`);
    
    const services = [
        ['身份证申领', 1, '居民身份证首次申领、换领、补领', '["户口簿","原身份证(换领)","照片回执"]', '15个工作日', '20元(换领)/40元(补领)', 'fa-id-card', 'blue', 1, 1],
        ['户口迁移', 1, '市内户口迁移、跨市户口迁移', '["房产证","户口簿","身份证","结婚证(如适用)"]', '10个工作日', '免费', 'fa-file-alt', 'green', 0, 2],
        ['居住证办理', 1, '居住证申领、签注、补办', '["身份证","居住证明","照片"]', '15个工作日', '免费', 'fa-home', 'orange', 1, 3],
        ['社保参保', 2, '城乡居民养老保险参保登记', '["身份证","户口簿","银行卡"]', '5个工作日', '免费', 'fa-shield-alt', 'blue', 1, 4],
        ['社保转移', 2, '养老保险关系转移接续', '["身份证","参保凭证"]', '45个工作日', '免费', 'fa-exchange-alt', 'green', 0, 5],
        ['失业登记', 2, '失业登记和失业保险金申领', '["身份证","解除劳动关系证明","银行卡"]', '5个工作日', '免费', 'fa-briefcase', 'purple', 0, 6],
        ['公积金提取', 3, '购房、租房、还贷提取公积金', '["身份证","银行卡","购房合同/租房合同"]', '3个工作日', '免费', 'fa-university', 'orange', 1, 7],
        ['公租房申请', 3, '公共租赁住房申请', '["身份证","户口簿","收入证明","住房情况证明"]', '30个工作日', '免费', 'fa-building', 'cyan', 0, 8],
        ['驾驶证换证', 4, '驾驶证期满换证、损毁换证', '["身份证","原驾驶证","体检证明","照片"]', '1个工作日', '10元', 'fa-car', 'blue', 1, 9],
        ['车辆年检', 4, '机动车安全技术检验预约', '["行驶证","交强险保单","车船税证明"]', '即时', '检测费按标准收取', 'fa-car-side', 'green', 0, 10],
        ['医保报销', 5, '医疗费用报销申请', '["身份证","医保卡","医疗费用发票","诊断证明"]', '15个工作日', '免费', 'fa-hospital', 'red', 1, 11],
        ['出生证明', 5, '出生医学证明办理', '["父母身份证","结婚证","医院证明"]', '即时', '免费', 'fa-baby', 'pink', 1, 12],
        ['企业注册', 7, '企业设立登记', '["股东身份证明","公司章程","经营场所证明"]', '3个工作日', '免费', 'fa-store', 'purple', 0, 13],
        ['营业执照', 7, '营业执照申领、变更、注销', '["身份证","申请书","相关证明材料"]', '3个工作日', '免费', 'fa-file-contract', 'orange', 0, 14]
    ];
    
    services.forEach(s => {
        db.run(`INSERT INTO services (name, category_id, description, materials, duration, fee, icon, color, is_hot, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, s);
    });
    
    db.run(`INSERT INTO banners (title, description, image_url, sort_order) VALUES ('一网通办 便民服务', '足不出户，轻松办理各类政务事项', '/images/banner1.jpg', 1)`);
    db.run(`INSERT INTO banners (title, description, image_url, sort_order) VALUES ('电子证照 便捷出行', '身份证、驾驶证等电子证照一码通行', '/images/banner2.jpg', 2)`);
    db.run(`INSERT INTO banners (title, description, image_url, sort_order) VALUES ('社保查询 一键掌握', '实时查询社保缴费记录和账户余额', '/images/banner3.jpg', 3)`);
    
    db.run(`INSERT INTO notices (title, content, type, publisher, publish_date) VALUES ('关于调整政务服务大厅工作时间的通知', '自2024年1月1日起，政务服务大厅工作时间调整为：周一至周五 9:00-17:00，周六 9:00-12:00。', 'notice', '政务服务中心', '2024-01-15')`);
    db.run(`INSERT INTO notices (title, content, type, publisher, publish_date) VALUES ('2024年度城乡居民医保缴费开始', '2024年度城乡居民基本医疗保险参保缴费工作已启动，请广大居民及时参保缴费。', 'news', '医疗保障局', '2024-01-12')`);
    db.run(`INSERT INTO notices (title, content, type, publisher, publish_date) VALUES ('电子证照应用范围进一步扩大', '即日起，电子身份证、电子驾驶证等电子证照可在更多场景使用。', 'news', '大数据局', '2024-01-10')`);
    db.run(`INSERT INTO notices (title, content, type, publisher, publish_date) VALUES ('春节期间政务服务安排公告', '春节期间（2月9日-2月17日）政务服务大厅暂停服务，2月18日恢复正常。', 'notice', '政务服务中心', '2024-01-08')`);
    
    db.run(`INSERT INTO service_centers (name, address, phone, working_hours, longitude, latitude) VALUES ('市政务服务中心', '北京市朝阳区建国路88号', '010-12345', '周一至周五 9:00-17:00', 116.463, 39.908)`);
    db.run(`INSERT INTO service_centers (name, address, phone, working_hours, longitude, latitude) VALUES ('区政务服务中心', '北京市朝阳区望京街道', '010-23456', '周一至周五 9:00-17:00', 116.473, 39.998)`);
    db.run(`INSERT INTO service_centers (name, address, phone, working_hours, longitude, latitude) VALUES ('街道便民服务中心', '北京市朝阳区望京西园四区', '010-34567', '周一至周六 9:00-17:00', 116.465, 40.001)`);
};

const saveDatabase = () => {
    if (db) {
        const data = db.export();
        const buffer = Buffer.from(data);
        fs.writeFileSync(dbPath, buffer);
    }
};

const prepare = (sql) => {
    return {
        run: (...params) => {
            db.run(sql, params);
            saveDatabase();
            return { lastInsertRowid: db.exec("SELECT last_insert_rowid()")[0]?.values[0]?.[0] };
        },
        get: (...params) => {
            const stmt = db.prepare(sql);
            stmt.bind(params);
            if (stmt.step()) {
                const row = stmt.getAsObject();
                stmt.free();
                return row;
            }
            stmt.free();
            return undefined;
        },
        all: (...params) => {
            const results = [];
            const stmt = db.prepare(sql);
            stmt.bind(params);
            while (stmt.step()) {
                results.push(stmt.getAsObject());
            }
            stmt.free();
            return results;
        }
    };
};

const exec = (sql) => {
    db.run(sql);
    saveDatabase();
};

module.exports = { db: { prepare, exec }, initDatabase, saveDatabase };
