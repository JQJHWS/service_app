const App = {
    init() {
        Router.init();
        Router.navigate('home');
        this.bindNavEvents();
        this.updateMessageBadge();
    },
    
    bindNavEvents() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.dataset.page;
                if (page) {
                    if (typeof HomePage !== 'undefined' && HomePage.destroy) {
                        HomePage.destroy();
                    }
                    Router.navigate(page);
                }
            });
        });
    },
    
    updateMessageBadge() {
        const unreadCount = AppData.messages.filter(m => !m.read).length;
        const badge = document.getElementById('message-badge');
        if (badge && unreadCount > 0) {
            badge.textContent = unreadCount;
            badge.style.display = 'flex';
        } else if (badge) {
            badge.style.display = 'none';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
