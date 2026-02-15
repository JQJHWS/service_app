const App = {
    async init() {
        Store.init();
        Modal.init();
        
        if (Store.isLoggedIn()) {
            this.showMainApp();
            await this.updateMessageBadge();
        } else {
            this.showLogin();
        }
        
        this.bindEvents();
    },
    
    bindEvents() {
        document.querySelectorAll('.login-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabName = tab.dataset.tab;
                document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.login-form').forEach(f => f.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById(`${tabName}-form`).classList.add('active');
            });
        });
        
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleLogin(Utils.serializeForm(e.target));
        });
        
        document.getElementById('register-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            await this.handleRegister(Utils.serializeForm(e.target));
        });
        
        document.getElementById('logout-btn')?.addEventListener('click', () => this.logout());
        
        const globalSearch = document.getElementById('global-search');
        if (globalSearch) {
            globalSearch.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const keyword = globalSearch.value.trim();
                    if (keyword) {
                        Router.navigate('services', { keyword });
                    }
                }
            });
        }
    },
    
    showLogin() {
        document.getElementById('login-page').classList.add('active');
        document.getElementById('main-app').classList.remove('active');
    },
    
    showMainApp() {
        document.getElementById('login-page').classList.remove('active');
        document.getElementById('main-app').classList.add('active');
        
        document.getElementById('user-name').textContent = Store.user?.name || '用户';
        
        Router.init();
        Router.navigate('home');
    },
    
    async handleLogin(data) {
        if (!data.username || !data.password) {
            Toast.error('请输入用户名和密码');
            return;
        }
        
        const btn = document.querySelector('#login-form button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';
        
        const res = await API.auth.login(data);
        
        btn.disabled = false;
        btn.innerHTML = '登录';
        
        if (res.success) {
            Store.setToken(res.data.token);
            Store.setUser(res.data.user);
            Toast.success('登录成功');
            this.showMainApp();
            await this.updateMessageBadge();
        } else {
            Toast.error(res.message);
        }
    },
    
    async handleRegister(data) {
        if (!data.username || !data.password || !data.name) {
            Toast.error('请填写完整信息');
            return;
        }
        
        if (data.password.length < 6) {
            Toast.error('密码长度不能少于6位');
            return;
        }
        
        const btn = document.querySelector('#register-form button[type="submit"]');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 注册中...';
        
        const res = await API.auth.register({
            username: data.username,
            password: data.password,
            name: data.name,
            idCard: data.idCard,
            phone: data.phone
        });
        
        btn.disabled = false;
        btn.innerHTML = '注册';
        
        if (res.success) {
            Store.setToken(res.data.token);
            Store.setUser(res.data.user);
            Toast.success('注册成功');
            this.showMainApp();
        } else {
            Toast.error(res.message);
        }
    },
    
    logout() {
        Modal.confirm('确定要退出登录吗？', () => {
            Store.clearUser();
            Toast.success('已退出登录');
            this.showLogin();
        });
    },
    
    async updateMessageBadge() {
        if (!Store.isLoggedIn()) return;
        
        const res = await API.messages.getUnreadCount();
        
        if (res.success) {
            const count = res.data.count;
            const badges = document.querySelectorAll('#message-badge, #mobile-message-badge');
            
            badges.forEach(badge => {
                if (count > 0) {
                    badge.textContent = count > 99 ? '99+' : count;
                    badge.style.display = 'flex';
                } else {
                    badge.style.display = 'none';
                }
            });
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
