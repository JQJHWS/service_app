const ServicesPage = {
    currentCategory: 'all',
    
    render(container) {
        container.innerHTML = `
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="搜索服务事项" id="service-search">
            </div>
            
            <div class="category-tabs">
                ${this.renderCategories()}
            </div>
            
            <div class="service-list" id="service-list">
                ${this.renderServices()}
            </div>
        `;
        
        this.bindEvents();
    },
    
    renderCategories() {
        return AppData.categories.map(cat => `
            <div class="category-tab ${cat.id === this.currentCategory ? 'active' : ''}" data-category="${cat.id}">
                ${cat.name}
            </div>
        `).join('');
    },
    
    renderServices(searchTerm = '') {
        let services = AppData.services;
        
        if (this.currentCategory !== 'all') {
            services = services.filter(s => s.category === this.currentCategory);
        }
        
        if (searchTerm) {
            services = services.filter(s => 
                s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                s.desc.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (services.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>未找到相关服务</p>
                </div>
            `;
        }
        
        return `
            <div class="card">
                ${services.map(service => `
                    <a href="#" class="service-list-item" data-service="${service.id}">
                        <div class="service-list-icon service-icon ${service.color}">
                            <i class="fas ${service.icon}"></i>
                        </div>
                        <div class="service-list-info">
                            <div class="service-list-title">${service.name}</div>
                            <div class="service-list-desc">${service.desc}</div>
                        </div>
                        <i class="fas fa-chevron-right service-list-arrow"></i>
                    </a>
                `).join('')}
            </div>
        `;
    },
    
    bindEvents() {
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                this.currentCategory = tab.dataset.category;
                document.querySelectorAll('.category-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                document.getElementById('service-list').innerHTML = this.renderServices();
                this.bindServiceItems();
            });
        });
        
        const searchInput = document.getElementById('service-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                document.getElementById('service-list').innerHTML = this.renderServices(e.target.value);
                this.bindServiceItems();
            });
        }
        
        this.bindServiceItems();
    },
    
    bindServiceItems() {
        document.querySelectorAll('.service-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const serviceId = item.dataset.service;
                Router.navigate('service-detail', { id: serviceId });
            });
        });
    }
};
