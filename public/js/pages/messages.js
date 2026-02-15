const MessagesPage = {
    page: 1,
    
    async render(container) {
        container.innerHTML = `
            <div class="page-header desktop-only">
                <h1 class="page-title">消息通知</h1>
                <button class="btn btn-secondary" onclick="MessagesPage.markAllRead()">全部已读</button>
            </div>
            
            <div id="messages-list">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="messages-pagination"></div>
        `;
        
        await this.loadMessages();
    },
    
    async loadMessages() {
        const container = document.getElementById('messages-list');
        const pagination = document.getElementById('messages-pagination');
        
        const res = await API.messages.getAll({ page: this.page, pageSize: 20 });
        
        if (!res.success) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${res.message}</p></div>`;
            return;
        }
        
        const { list, total, pageSize } = res.data;
        
        if (list.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-bell-slash"></i>
                    <p>暂无消息通知</p>
                </div>
            `;
            pagination.innerHTML = '';
            return;
        }
        
        container.innerHTML = list.map(msg => `
            <div class="message-item ${msg.is_read ? '' : 'unread'}" style="background: ${msg.is_read ? 'transparent' : 'var(--primary-light)'}; border-bottom: 1px solid var(--border-color); padding: 16px; cursor: pointer;" data-id="${msg.id}">
                <div class="message-avatar" style="width: 44px; height: 44px; border-radius: 50%; background: var(--primary-color); color: white; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
                    <i class="fas ${this.getMessageIcon(msg.type)}"></i>
                </div>
                <div class="message-content" style="flex: 1;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                        <span style="font-weight: 500;">${msg.title}</span>
                        <span style="font-size: 12px; color: var(--text-light);">${Utils.formatTime(msg.created_at)}</span>
                    </div>
                    <div style="font-size: 13px; color: var(--text-secondary);">${msg.content}</div>
                </div>
            </div>
        `).join('');
        
        container.querySelectorAll('.message-item').forEach(item => {
            item.addEventListener('click', () => this.markRead(item.dataset.id));
        });
        
        const totalPages = Math.ceil(total / pageSize);
        if (totalPages > 1) {
            pagination.innerHTML = this.renderPagination(totalPages);
        } else {
            pagination.innerHTML = '';
        }
    },
    
    renderPagination(totalPages) {
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="MessagesPage.goToPage(${this.page - 1})">上一页</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="MessagesPage.goToPage(${i})">${i}</button>`;
        }
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="MessagesPage.goToPage(${this.page + 1})">下一页</button>`;
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadMessages();
    },
    
    getMessageIcon(type) {
        const icons = {
            progress: 'fa-clock',
            payment: 'fa-credit-card',
            success: 'fa-check-circle',
            warning: 'fa-exclamation-triangle',
            reminder: 'fa-calendar-check',
            notice: 'fa-bell'
        };
        return icons[type] || 'fa-bell';
    },
    
    async markRead(id) {
        await API.messages.markRead(id);
        await this.loadMessages();
        App.updateMessageBadge();
    },
    
    async markAllRead() {
        const res = await API.messages.markAllRead();
        if (res.success) {
            Toast.success('已全部标记为已读');
            this.loadMessages();
            App.updateMessageBadge();
        }
    }
};
