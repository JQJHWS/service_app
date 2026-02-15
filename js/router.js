const Router = {
    currentPage: 'home',
    history: ['home'],
    
    init() {
        window.addEventListener('popstate', (e) => {
            if (e.state && e.state.page) {
                this.navigate(e.state.page, e.state.params, false);
            }
        });
    },
    
    navigate(page, params = {}, pushState = true) {
        this.currentPage = page;
        
        if (pushState) {
            this.history.push(page);
            window.history.pushState({ page, params }, '', `#${page}`);
        }
        
        this.updateNav(page);
        this.renderPage(page, params);
    },
    
    updateNav(page) {
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => {
            const itemPage = item.dataset.page;
            if (itemPage === page) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    },
    
    renderPage(page, params) {
        const mainContent = document.getElementById('main-content');
        mainContent.innerHTML = '';
        mainContent.classList.add('fade-in');
        
        switch (page) {
            case 'home':
                HomePage.render(mainContent);
                break;
            case 'services':
                ServicesPage.render(mainContent);
                break;
            case 'messages':
                MessagesPage.render(mainContent);
                break;
            case 'profile':
                ProfilePage.render(mainContent);
                break;
            case 'service-detail':
                ServiceDetailPage.render(mainContent, params.id);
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
