const ServicesPage = {
    currentCategory: 'all',
    keyword: '',
    page: 1,
    
    async render(container) {
        const categoriesRes = await API.services.getCategories();
        const categories = categoriesRes.success ? categoriesRes.data : [];
        
        const urlParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
        this.currentCategory = urlParams.get('category') || 'all';
        this.keyword = urlParams.get('keyword') || '';
        
        container.innerHTML = `
            <div class="page-header desktop-only">
                <h1 class="page-title">办事服务</h1>
            </div>
            
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" placeholder="搜索服务事项" id="service-search" value="${this.keyword}">
            </div>
            
            <div class="tabs">
                <button class="tab ${this.currentCategory === 'all' ? 'active' : ''}" data-category="all">全部</button>
                ${categories.map(cat => `
                    <button class="tab ${this.currentCategory === cat.code ? 'active' : ''}" data-category="${cat.code}">${cat.name}</button>
                `).join('')}
            </div>
            
            <div class="service-list" id="service-list">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="service-pagination"></div>
        `;
        
        this.bindEvents();
        await this.loadServices();
    },
    
    async loadServices() {
        const container = document.getElementById('service-list');
        const pagination = document.getElementById('service-pagination');
        
        const params = {
            category: this.currentCategory,
            keyword: this.keyword,
            page: this.page,
            pageSize: 12
        };
        
        const res = await API.services.getAll(params);
        
        if (!res.success) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${res.message}</p></div>`;
            return;
        }
        
        const { list, total, pageSize } = res.data;
        
        if (list.length === 0) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-search"></i><p>未找到相关服务</p></div>`;
            pagination.innerHTML = '';
            return;
        }
        
        container.innerHTML = list.map(service => `
            <a href="#" class="service-list-item" data-service-id="${service.id}">
                <div class="service-list-icon service-icon ${service.color || 'blue'}">
                    <i class="fas ${service.icon || 'fa-file-alt'}"></i>
                </div>
                <div class="service-list-info">
                    <div class="service-list-title">${service.name}</div>
                    <div class="service-list-desc">${service.description || ''}</div>
                    <div style="margin-top: 4px;">
                        <span class="tag tag-blue">${service.duration || '即时办理'}</span>
                        <span class="tag tag-green" style="margin-left: 4px;">${service.fee || '免费'}</span>
                    </div>
                </div>
                <i class="fas fa-chevron-right service-list-arrow"></i>
            </a>
        `).join('');
        
        const totalPages = Math.ceil(total / pageSize);
        if (totalPages > 1) {
            pagination.innerHTML = this.renderPagination(totalPages);
        } else {
            pagination.innerHTML = '';
        }
        
        this.bindServiceItems();
    },
    
    renderPagination(totalPages) {
        let html = '';
        
        html += `<button ${this.page === 1 ? 'disabled' : ''} onclick="ServicesPage.goToPage(${this.page - 1})">上一页</button>`;
        
        for (let i = 1; i <= totalPages; i++) {
            if (i === 1 || i === totalPages || (i >= this.page - 2 && i <= this.page + 2)) {
                html += `<button class="${i === this.page ? 'active' : ''}" onclick="ServicesPage.goToPage(${i})">${i}</button>`;
            } else if (i === this.page - 3 || i === this.page + 3) {
                html += `<button disabled>...</button>`;
            }
        }
        
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="ServicesPage.goToPage(${this.page + 1})">下一页</button>`;
        
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadServices();
        Utils.scrollToTop();
    },
    
    bindEvents() {
        document.querySelectorAll('.tab[data-category]').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentCategory = tab.dataset.category;
                this.page = 1;
                this.loadServices();
            });
        });
        
        const searchInput = document.getElementById('service-search');
        if (searchInput) {
            searchInput.addEventListener('input', Utils.debounce((e) => {
                this.keyword = e.target.value.trim();
                this.page = 1;
                this.loadServices();
            }, 300));
        }
    },
    
    bindServiceItems() {
        document.querySelectorAll('.service-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const serviceId = item.dataset.serviceId;
                Router.navigate('service-detail', { id: serviceId });
            });
        });
    }
};
