const Router = {
    currentPage: 'home',
    history: [],
    
    init() {
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.navigate(e.state.page, e.state.params, false);
            }
        });
        
        this.bindNavEvents();
    },
    
    bindNavEvents() {
        document.querySelectorAll('[data-page]').forEach(el => {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                const page = el.dataset.page;
                if (page) {
                    this.navigate(page);
                }
            });
        });
    },
    
    navigate(page, params = {}, pushState = true) {
        if (!Store.isLoggedIn() && !['home', 'services'].includes(page)) {
            return;
        }
        
        this.currentPage = page;
        
        if (pushState) {
            this.history.push(page);
            const url = params.id ? `#${page}/${params.id}` : `#${page}`;
            window.history.pushState({ page, params }, '', url);
        }
        
        this.updateNav(page);
        this.renderPage(page, params);
        Utils.scrollToTop();
    },
    
    updateNav(page) {
        document.querySelectorAll('.nav-item, .nav-link').forEach(item => {
            const itemPage = item.dataset.page;
            if (itemPage === page || (page === 'service-detail' && itemPage === 'services')) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    },
    
    renderPage(page, params) {
        const mainContent = document.getElementById('main-content');
        mainContent.innerHTML = '<div class="loading"></div>';
        mainContent.classList.add('fade-in');
        
        switch (page) {
            case 'home':
                HomePage.render(mainContent);
                break;
            case 'services':
                ServicesPage.render(mainContent);
                break;
            case 'service-detail':
                ServiceDetailPage.render(mainContent, params.id);
                break;
            case 'applications':
                ApplicationsPage.render(mainContent);
                break;
            case 'appointments':
                AppointmentsPage.render(mainContent);
                break;
            case 'messages':
                MessagesPage.render(mainContent);
                break;
            case 'profile':
                ProfilePage.render(mainContent);
                break;
            case 'consultations':
                ConsultationsPage.render(mainContent);
                break;
            default:
                mainContent.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>页面不存在</p></div>';
        }
    },
    
    back() {
        if (this.history.length > 1) {
            this.history.pop();
            const prevPage = this.history[this.history.length - 1];
            this.navigate(prevPage, {}, false);
            window.history.back();
        }
    }
};
