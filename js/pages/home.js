const HomePage = {
    currentBanner: 0,
    bannerInterval: null,
    
    render(container) {
        container.innerHTML = `
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="搜索服务事项">
            </div>
            
            <div class="banner" id="banner">
                ${this.renderBanner()}
            </div>
            
            <div class="section">
                <div class="section-title">
                    <span>常用服务</span>
                </div>
                <div class="grid-4">
                    ${this.renderQuickServices()}
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div class="section">
                <div class="section-title">
                    <span>热门服务</span>
                    <a href="#" class="more" onclick="Router.navigate('services')">更多 ></a>
                </div>
                <div class="flex-scroll">
                    ${this.renderHotServices()}
                </div>
            </div>
            
            <div class="divider"></div>
            
            <div class="section">
                <div class="section-title">
                    <span>通知公告</span>
                    <a href="#" class="more">更多 ></a>
                </div>
                <div class="card">
                    ${this.renderNotices()}
                </div>
            </div>
        `;
        
        this.startBannerRotation();
        this.bindEvents();
    },
    
    renderBanner() {
        const banner = AppData.banners[this.currentBanner];
        return `
            <img src="${banner.image}" alt="${banner.title}">
            <div class="banner-content">
                <div class="banner-title">${banner.title}</div>
                <div class="banner-desc">${banner.desc}</div>
            </div>
            <div class="banner-dots">
                ${AppData.banners.map((_, i) => `
                    <span class="banner-dot ${i === this.currentBanner ? 'active' : ''}"></span>
                `).join('')}
            </div>
        `;
    },
    
    renderQuickServices() {
        return AppData.quickServices.map(service => `
            <a href="#" class="service-grid-item" data-service="${service.id}">
                <div class="service-icon ${service.color}">
                    <i class="fas ${service.icon}"></i>
                </div>
                <span>${service.name}</span>
            </a>
        `).join('');
    },
    
    renderHotServices() {
        return AppData.hotServices.map(service => `
            <a href="#" class="hot-service-card" data-service="${service.id}">
                <div class="icon service-icon ${service.color}">
                    <i class="fas ${service.icon}"></i>
                </div>
                <div class="title">${service.name}</div>
                <div class="desc">${service.desc}</div>
            </a>
        `).join('');
    },
    
    renderNotices() {
        return AppData.notices.map(notice => `
            <a href="#" class="notice-item">
                <div class="notice-icon">
                    <i class="fas ${notice.type === 'notice' ? 'fa-bullhorn' : 'fa-newspaper'}"></i>
                </div>
                <div class="notice-content">
                    <div class="notice-title">${notice.title}</div>
                    <div class="notice-meta">${notice.date}</div>
                </div>
            </a>
        `).join('');
    },
    
    startBannerRotation() {
        if (this.bannerInterval) {
            clearInterval(this.bannerInterval);
        }
        
        this.bannerInterval = setInterval(() => {
            this.currentBanner = (this.currentBanner + 1) % AppData.banners.length;
            const bannerEl = document.getElementById('banner');
            if (bannerEl) {
                bannerEl.innerHTML = this.renderBanner();
            }
        }, 4000);
    },
    
    bindEvents() {
        document.querySelectorAll('.service-grid-item, .hot-service-card').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const serviceId = item.dataset.service;
                if (serviceId) {
                    Router.navigate('service-detail', { id: serviceId });
                }
            });
        });
    },
    
    destroy() {
        if (this.bannerInterval) {
            clearInterval(this.bannerInterval);
        }
    }
};
