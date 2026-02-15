const AppData = {
    user: {
        name: '张三',
        id: '110101199001011234',
        phone: '138****8888',
        avatar: '张'
    },
    
    banners: [
        {
            id: 1,
            title: '一网通办 便民服务',
            desc: '足不出户，轻松办理各类政务事项',
            image: 'https://picsum.photos/400/140?random=1'
        },
        {
            id: 2,
            title: '电子证照 便捷出行',
            desc: '身份证、驾驶证等电子证照一码通行',
            image: 'https://picsum.photos/400/140?random=2'
        },
        {
            id: 3,
            title: '社保查询 一键掌握',
            desc: '实时查询社保缴费记录和账户余额',
            image: 'https://picsum.photos/400/140?random=3'
        }
    ],
    
    quickServices: [
        { id: 1, name: '身份证办理', icon: 'fa-id-card', color: 'blue' },
        { id: 2, name: '社保服务', icon: 'fa-shield-alt', color: 'green' },
        { id: 3, name: '公积金', icon: 'fa-university', color: 'orange' },
        { id: 4, name: '医保服务', icon: 'fa-hospital', color: 'red' },
        { id: 5, name: '驾驶证', icon: 'fa-car', color: 'purple' },
        { id: 6, name: '护照签证', icon: 'fa-passport', color: 'cyan' },
        { id: 7, name: '税务服务', icon: 'fa-file-invoice-dollar', color: 'green' },
        { id: 8, name: '更多服务', icon: 'fa-ellipsis-h', color: 'blue' }
    ],
    
    hotServices: [
        { id: 101, name: '居住证办理', icon: 'fa-home', color: 'blue', desc: '在线申请居住证', count: 12580 },
        { id: 102, name: '出生证明', icon: 'fa-baby', color: 'pink', desc: '出生医学证明', count: 8960 },
        { id: 103, name: '婚姻登记', icon: 'fa-heart', color: 'red', desc: '预约婚姻登记', count: 7234 },
        { id: 104, name: '不动产登记', icon: 'fa-building', color: 'orange', desc: '房产交易登记', count: 6521 }
    ],
    
    notices: [
        { id: 1, title: '关于调整政务服务大厅工作时间的通知', date: '2024-01-15', type: 'notice' },
        { id: 2, title: '2024年度城乡居民医保缴费开始', date: '2024-01-12', type: 'news' },
        { id: 3, title: '电子证照应用范围进一步扩大', date: '2024-01-10', type: 'news' },
        { id: 4, title: '春节期间政务服务安排公告', date: '2024-01-08', type: 'notice' }
    ],
    
    categories: [
        { id: 'all', name: '全部' },
        { id: 'identity', name: '身份户籍' },
        { id: 'social', name: '社保就业' },
        { id: 'housing', name: '住房保障' },
        { id: 'transport', name: '交通出行' },
        { id: 'health', name: '医疗卫生' },
        { id: 'education', name: '教育培训' },
        { id: 'business', name: '企业服务' }
    ],
    
    services: [
        { id: 1, name: '身份证申领', category: 'identity', icon: 'fa-id-card', color: 'blue', desc: '居民身份证首次申领、换领、补领', materials: ['户口簿', '原身份证(换领)', '照片回执'], duration: '15个工作日', fee: '20元(换领)/40元(补领)' },
        { id: 2, name: '户口迁移', category: 'identity', icon: 'fa-file-alt', color: 'green', desc: '市内户口迁移、跨市户口迁移', materials: ['房产证', '户口簿', '身份证', '结婚证(如适用)'], duration: '10个工作日', fee: '免费' },
        { id: 3, name: '居住证办理', category: 'identity', icon: 'fa-home', color: 'orange', desc: '居住证申领、签注、补办', materials: ['身份证', '居住证明', '照片'], duration: '15个工作日', fee: '免费' },
        { id: 4, name: '社保参保', category: 'social', icon: 'fa-shield-alt', color: 'blue', desc: '城乡居民养老保险参保登记', materials: ['身份证', '户口簿', '银行卡'], duration: '5个工作日', fee: '免费' },
        { id: 5, name: '社保转移', category: 'social', icon: 'fa-exchange-alt', color: 'green', desc: '养老保险关系转移接续', materials: ['身份证', '参保凭证'], duration: '45个工作日', fee: '免费' },
        { id: 6, name: '失业登记', category: 'social', icon: 'fa-briefcase', color: 'purple', desc: '失业登记和失业保险金申领', materials: ['身份证', '解除劳动关系证明', '银行卡'], duration: '5个工作日', fee: '免费' },
        { id: 7, name: '公积金提取', category: 'housing', icon: 'fa-university', color: 'orange', desc: '购房、租房、还贷提取公积金', materials: ['身份证', '银行卡', '购房合同/租房合同'], duration: '3个工作日', fee: '免费' },
        { id: 8, name: '公租房申请', category: 'housing', icon: 'fa-building', color: 'cyan', desc: '公共租赁住房申请', materials: ['身份证', '户口簿', '收入证明', '住房情况证明'], duration: '30个工作日', fee: '免费' },
        { id: 9, name: '驾驶证换证', category: 'transport', icon: 'fa-car', color: 'blue', desc: '驾驶证期满换证、损毁换证', materials: ['身份证', '原驾驶证', '体检证明', '照片'], duration: '1个工作日', fee: '10元' },
        { id: 10, name: '车辆年检', category: 'transport', icon: 'fa-car-side', color: 'green', desc: '机动车安全技术检验预约', materials: ['行驶证', '交强险保单', '车船税证明'], duration: '即时', fee: '检测费按标准收取' },
        { id: 11, name: '医保报销', category: 'health', icon: 'fa-hospital', color: 'red', desc: '医疗费用报销申请', materials: ['身份证', '医保卡', '医疗费用发票', '诊断证明'], duration: '15个工作日', fee: '免费' },
        { id: 12, name: '出生证明', category: 'health', icon: 'fa-baby', color: 'pink', desc: '出生医学证明办理', materials: ['父母身份证', '结婚证', '医院证明'], duration: '即时', fee: '免费' },
        { id: 13, name: '企业注册', category: 'business', icon: 'fa-store', color: 'purple', desc: '企业设立登记', materials: ['股东身份证明', '公司章程', '经营场所证明'], duration: '3个工作日', fee: '免费' },
        { id: 14, name: '营业执照', category: 'business', icon: 'fa-file-contract', color: 'orange', desc: '营业执照申领、变更、注销', materials: ['身份证', '申请书', '相关证明材料'], duration: '3个工作日', fee: '免费' }
    ],
    
    messages: [
        { id: 1, title: '身份证办理进度更新', content: '您的身份证补办申请已审核通过，正在制证中，预计15个工作日内完成。', time: '10分钟前', read: false, type: 'progress' },
        { id: 2, title: '社保缴费提醒', content: '您本月的社保缴费已成功扣款，缴费金额：856.32元，请查收。', time: '2小时前', read: false, type: 'payment' },
        { id: 3, title: '公积金提取成功', content: '您的公积金提取申请已审核通过，金额50000元已转入您的银行账户。', time: '昨天', read: false, type: 'success' },
        { id: 4, title: '驾驶证即将到期', content: '您的驾驶证将于30天后到期，请及时办理换证业务。', time: '3天前', read: true, type: 'warning' },
        { id: 5, title: '预约提醒', content: '您预约的"居住证办理"业务将于明天上午9:00在政务服务中心办理，请准时到达。', time: '1周前', read: true, type: 'reminder' }
    ],
    
    myApplications: [
        { id: 1, service: '身份证补办', status: 'processing', progress: 60, date: '2024-01-10', step: '制证中' },
        { id: 2, service: '公积金提取', status: 'success', progress: 100, date: '2024-01-08', step: '已完成' },
        { id: 3, service: '社保参保', status: 'success', progress: 100, date: '2024-01-05', step: '已完成' },
        { id: 4, service: '居住证签注', status: 'pending', progress: 20, date: '2024-01-12', step: '待审核' }
    ],
    
    steps: {
        identity: [
            { title: '提交申请', desc: '在线填写申请表并上传材料' },
            { title: '审核受理', desc: '工作人员审核申请材料' },
            { title: '制证发证', desc: '制作证件并通知领取' }
        ],
        default: [
            { title: '提交申请', desc: '在线填写申请表并上传材料' },
            { title: '审核受理', desc: '工作人员审核申请材料' },
            { title: '办理中', desc: '相关部门办理业务' },
            { title: '办结', desc: '业务办理完成' }
        ]
    }
};
