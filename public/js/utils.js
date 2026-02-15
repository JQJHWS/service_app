const Utils = {
    formatDate(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleDateString('zh-CN');
    },
    
    formatDateTime(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        return date.toLocaleString('zh-CN');
    },
    
    formatTime(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return '刚刚';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
        
        return this.formatDate(dateStr);
    },
    
    getStatusText(status) {
        const statusMap = {
            pending: '待审核',
            processing: '处理中',
            success: '已完成',
            rejected: '已驳回',
            cancelled: '已取消'
        };
        return statusMap[status] || status;
    },
    
    getStatusClass(status) {
        const classMap = {
            pending: 'status-pending',
            processing: 'status-processing',
            success: 'status-success',
            rejected: 'status-rejected',
            cancelled: 'status-cancelled'
        };
        return classMap[status] || '';
    },
    
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    serializeForm(form) {
        const formData = new FormData(form);
        const obj = {};
        for (const [key, value] of formData) {
            obj[key] = value;
        }
        return obj;
    },
    
    validateIdCard(idCard) {
        if (!idCard) return true;
        const reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
        return reg.test(idCard);
    },
    
    validatePhone(phone) {
        if (!phone) return true;
        const reg = /^1[3-9]\d{9}$/;
        return reg.test(phone);
    },
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    truncate(text, length = 50) {
        if (!text || text.length <= length) return text;
        return text.substring(0, length) + '...';
    },
    
    generateStars(rating) {
        let stars = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                stars += '<i class="fas fa-star" style="color: #fbbc04;"></i>';
            } else {
                stars += '<i class="far fa-star" style="color: #dadce0;"></i>';
            }
        }
        return stars;
    },
    
    isMobile() {
        return window.innerWidth <= 768;
    },
    
    scrollToTop() {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
};
