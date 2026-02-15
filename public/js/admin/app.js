const AdminApp = {
    currentPage: 'dashboard',
    
    async init() {
        Store.init();
        
        if (!Store.isLoggedIn() || !Store.isAdmin()) {
            window.location.href = '/';
            return;
        }
        
        document.getElementById('admin-name').textContent = Store.user?.name || '管理员';
        
        this.bindEvents();
        this.navigate('dashboard');
    },
    
    bindEvents() {
        document.querySelectorAll('.admin-nav-item[data-page]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                this.navigate(page);
            });
        });
    },
    
    navigate(page) {
        this.currentPage = page;
        
        document.querySelectorAll('.admin-nav-item').forEach(item => {
            if (item.dataset.page === page) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
        
        const titles = {
            dashboard: '数据概览',
            applications: '办件管理',
            appointments: '预约管理',
            services: '服务管理',
            users: '用户管理',
            notices: '公告管理',
            consultations: '咨询管理'
        };
        
        document.getElementById('page-title').textContent = titles[page] || page;
        
        const content = document.getElementById('admin-content');
        content.innerHTML = '<div class="loading"></div>';
        
        switch (page) {
            case 'dashboard':
                AdminDashboard.render(content);
                break;
            case 'applications':
                AdminApplications.render(content);
                break;
            case 'appointments':
                AdminAppointments.render(content);
                break;
            case 'services':
                AdminServices.render(content);
                break;
            case 'users':
                AdminUsers.render(content);
                break;
            default:
                content.innerHTML = '<div class="empty-state"><p>页面开发中...</p></div>';
        }
    },
    
    toggleSidebar() {
        const sidebar = document.querySelector('.admin-sidebar');
        sidebar.classList.toggle('open');
    },
    
    logout() {
        Modal.confirm('确定要退出登录吗？', () => {
            Store.clearUser();
            window.location.href = '/';
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    AdminApp.init();
});
