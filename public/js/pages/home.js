const HomePage = {
    banners: [],
    currentBanner: 0,
    bannerInterval: null,
    
    async render(container) {
        const [bannersRes, categoriesRes, hotServicesRes, noticesRes] = await Promise.all([
            API.users.getBanners(),
            API.services.getCategories(),
            API.services.getHot(),
            API.users.getNotices({ pageSize: 4 })
        ]);
        
        this.banners = bannersRes.success ? bannersRes.data : [];
        const categories = categoriesRes.success ? categoriesRes.data : [];
        const hotServices = hotServicesRes.success ? hotServicesRes.data : [];
        const notices = noticesRes.success ? noticesRes.data.list : [];
        
        container.innerHTML = `
            <div class="banner" id="home-banner">
                ${this.renderBanner()}
            </div>
            
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="搜索服务事项" id="home-search">
            </div>
            
            <section class="section">
                <div class="section-title">
                    <span>服务分类</span>
                </div>
                <div class="service-grid">
                    ${this.renderCategories(categories)}
                </div>
            </section>
            
            <div class="divider"></div>
            
            <section class="section">
                <div class="section-title">
                    <span>热门服务</span>
                    <a href="#" class="more" data-page="services">更多 ></a>
                </div>
                <div class="hot-services-scroll">
                    ${this.renderHotServices(hotServices)}
                </div>
            </section>
            
            <div class="divider"></div>
            
            <section class="section">
                <div class="section-title">
                    <span>通知公告</span>
                </div>
                <div class="card">
                    ${this.renderNotices(notices)}
                </div>
            </section>
            
            ${Store.isLoggedIn() ? `
            <div class="divider"></div>
            
            <section class="section">
                <div class="section-title">
                    <span>我的办件</span>
                    <a href="#" class="more" data-page="applications">查看全部 ></a>
                </div>
                <div id="my-applications-preview">
                    <div class="loading"></div>
                </div>
            </section>
            ` : ''}
        `;
        
        this.startBannerRotation();
        this.bindEvents();
        
        if (Store.isLoggedIn()) {
            this.loadApplicationsPreview();
        }
    },
    
    renderBanner() {
        if (this.banners.length === 0) {
            return `
                <div style="background: linear-gradient(135deg, var(--primary-color), var(--primary-dark)); height: 200px; display: flex; align-items: center; justify-content: center; color: white;">
                    <div style="text-align: center;">
                        <h2 style="font-size: 24px; margin-bottom: 8px;">政务服务平台</h2>
                        <p style="opacity: 0.9;">一网通办 · 便民服务</p>
                    </div>
                </div>
            `;
        }
        
        const banner = this.banners[this.currentBanner];
        return `
            <img src="${banner.image_url || 'https://picsum.photos/800/200?random=' + banner.id}" alt="${banner.title}">
            <div class="banner-content">
                <div class="banner-title">${banner.title}</div>
                <div class="banner-desc">${banner.description || ''}</div>
            </div>
            <div class="banner-dots">
                ${this.banners.map((_, i) => `
                    <span class="banner-dot ${i === this.currentBanner ? 'active' : ''}"></span>
                `).join('')}
            </div>
        `;
    },
    
    renderCategories(categories) {
        const defaultCategories = [
            { code: 'identity', name: '身份户籍', icon: 'fa-id-card', color: 'blue' },
            { code: 'social', name: '社保就业', icon: 'fa-shield-alt', color: 'green' },
            { code: 'housing', name: '住房保障', icon: 'fa-home', color: 'orange' },
            { code: 'transport', name: '交通出行', icon: 'fa-car', color: 'purple' },
            { code: 'health', name: '医疗卫生', icon: 'fa-hospital', color: 'red' },
            { code: 'education', name: '教育培训', icon: 'fa-graduation-cap', color: 'cyan' },
            { code: 'business', name: '企业服务', icon: 'fa-building', color: 'pink' },
            { code: 'legal', name: '法律服务', icon: 'fa-gavel', color: 'blue' }
        ];
        
        const cats = categories.length > 0 ? categories : defaultCategories;
        
        return cats.map(cat => `
            <a href="#" class="service-grid-item" data-category="${cat.code}">
                <div class="service-icon ${cat.color || 'blue'}">
                    <i class="fas ${cat.icon || 'fa-folder'}"></i>
                </div>
                <span>${cat.name}</span>
            </a>
        `).join('');
    },
    
    renderHotServices(services) {
        if (services.length === 0) {
            return '<div class="empty-state"><p>暂无热门服务</p></div>';
        }
        
        return services.map(service => `
            <a href="#" class="hot-service-card" data-service-id="${service.id}">
                <div class="icon service-icon ${service.color || 'blue'}">
                    <i class="fas ${service.icon || 'fa-file-alt'}"></i>
                </div>
                <div class="title">${service.name}</div>
                <div class="desc">${service.description || '在线办理'}</div>
            </a>
        `).join('');
    },
    
    renderNotices(notices) {
        if (notices.length === 0) {
            return '<div class="empty-state"><p>暂无通知公告</p></div>';
        }
        
        return notices.map(notice => `
            <a href="#" class="notice-item" data-notice-id="${notice.id}">
                <div class="notice-icon">
                    <i class="fas ${notice.type === 'notice' ? 'fa-bullhorn' : 'fa-newspaper'}"></i>
                </div>
                <div class="notice-content">
                    <div class="notice-title">${notice.title}</div>
                    <div class="notice-meta">${notice.publish_date || ''}</div>
                </div>
            </a>
        `).join('');
    },
    
    async loadApplicationsPreview() {
        const container = document.getElementById('my-applications-preview');
        if (!container) return;
        
        const res = await API.applications.getAll({ pageSize: 3 });
        
        if (!res.success || res.data.list.length === 0) {
            container.innerHTML = `
                <div class="card">
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p>暂无办件记录</p>
                    </div>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="card">
                ${res.data.list.map(app => `
                    <div class="application-card" style="border-bottom: 1px solid var(--border-color);">
                        <div class="application-header">
                            <span class="application-title">${app.service_name}</span>
                            <span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span>
                        </div>
                        <div class="application-meta">
                            <span>提交时间：${Utils.formatDate(app.created_at)}</span>
                            <span style="margin-left: 16px;">当前进度：${app.current_step || '-'}</span>
                        </div>
                        <div class="progress-bar" style="margin-top: 8px;">
                            <div class="progress-fill" style="width: ${app.progress}%"></div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    },
    
    startBannerRotation() {
        if (this.bannerInterval) {
            clearInterval(this.bannerInterval);
        }
        
        if (this.banners.length > 1) {
            this.bannerInterval = setInterval(() => {
                this.currentBanner = (this.currentBanner + 1) % this.banners.length;
                const bannerEl = document.getElementById('home-banner');
                if (bannerEl) {
                    bannerEl.innerHTML = this.renderBanner();
                }
            }, 5000);
        }
    },
    
    bindEvents() {
        document.querySelectorAll('.service-grid-item[data-category]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const category = item.dataset.category;
                Router.navigate('services', { category });
            });
        });
        
        document.querySelectorAll('.hot-service-card').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const serviceId = item.dataset.serviceId;
                Router.navigate('service-detail', { id: serviceId });
            });
        });
        
        const searchInput = document.getElementById('home-search');
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    const keyword = searchInput.value.trim();
                    if (keyword) {
                        Router.navigate('services', { keyword });
                    }
                }
            });
        }
    },
    
    destroy() {
        if (this.bannerInterval) {
            clearInterval(this.bannerInterval);
        }
    }
};
