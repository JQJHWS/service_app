const MessagesPage = {
    render(container) {
        const unreadCount = AppData.messages.filter(m => !m.read).length;
        
        container.innerHTML = `
            <div class="section">
                <div class="section-title">
                    <span>消息通知</span>
                    ${unreadCount > 0 ? `<span class="tag tag-red">${unreadCount}条未读</span>` : ''}
                </div>
            </div>
            
            <div class="card" style="margin: 0 16px;">
                ${this.renderMessages()}
            </div>
        `;
        
        this.bindEvents();
    },
    
    renderMessages() {
        if (AppData.messages.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <p>暂无消息通知</p>
                </div>
            `;
        }
        
        return AppData.messages.map(msg => `
            <div class="message-item ${msg.read ? '' : 'unread'}" data-id="${msg.id}">
                <div class="message-avatar">
                    <i class="fas ${this.getMessageIcon(msg.type)}"></i>
                </div>
                <div class="message-content">
                    <div class="message-header">
                        <span class="message-title">${msg.title}</span>
                        <span class="message-time">${msg.time}</span>
                    </div>
                    <div class="message-text">${msg.content}</div>
                </div>
            </div>
        `).join('');
    },
    
    getMessageIcon(type) {
        const icons = {
            progress: 'fa-clock',
            payment: 'fa-credit-card',
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            reminder: 'fa-calendar-check'
        };
        return icons[type] || 'fa-bell';
    },
    
    bindEvents() {
        document.querySelectorAll('.message-item').forEach(item => {
            item.addEventListener('click', () => {
                const id = parseInt(item.dataset.id);
                const msg = AppData.messages.find(m => m.id === id);
                if (msg) {
                    msg.read = true;
                    item.classList.remove('unread');
                    this.updateBadge();
                }
            });
        });
    },
    
    updateBadge() {
        const unreadCount = AppData.messages.filter(m => !m.read).length;
        const badge = document.getElementById('message-badge');
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    }
};
