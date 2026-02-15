const ProfilePage = {
    render(container) {
        container.innerHTML = `
            ${this.renderHeader()}
            
            <div class="menu-group">
                <div class="menu-item" onclick="Router.navigate('services')">
                    <div class="menu-icon service-icon blue">
                        <i class="fas fa-file-alt"></i>
                    </div>
                    <span class="menu-text">我的办件</span>
                    <span class="menu-badge">${AppData.myApplications.length}</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
                <div class="menu-item">
                    <div class="menu-icon service-icon green">
                        <i class="fas fa-bookmark"></i>
                    </div>
                    <span class="menu-text">我的收藏</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
                <div class="menu-item">
                    <div class="menu-icon service-icon orange">
                        <i class="fas fa-calendar-check"></i>
                    </div>
                    <span class="menu-text">我的预约</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
            </div>
            
            <div class="section">
                <div class="section-title">
                    <span>办件进度</span>
                    <a href="#" class="more">查看全部 ></a>
                </div>
                <div class="card">
                    ${this.renderProgress()}
                </div>
            </div>
            
            <div class="menu-group">
                <div class="menu-item">
                    <div class="menu-icon service-icon purple">
                        <i class="fas fa-id-card"></i>
                    </div>
                    <span class="menu-text">电子证照</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
                <div class="menu-item">
                    <div class="menu-icon service-icon cyan">
                        <i class="fas fa-map-marker-alt"></i>
                    </div>
                    <span class="menu-text">办事网点</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
                <div class="menu-item">
                    <div class="menu-icon service-icon green">
                        <i class="fas fa-headset"></i>
                    </div>
                    <span class="menu-text">咨询投诉</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
                <div class="menu-item">
                    <div class="menu-icon service-icon blue">
                        <i class="fas fa-cog"></i>
                    </div>
                    <span class="menu-text">设置</span>
                    <i class="fas fa-chevron-right menu-arrow"></i>
                </div>
            </div>
        `;
    },
    
    renderHeader() {
        const user = AppData.user;
        const completedCount = AppData.myApplications.filter(a => a.status === 'success').length;
        const processingCount = AppData.myApplications.filter(a => a.status === 'processing').length;
        
        return `
            <div class="profile-header">
                <div class="profile-avatar">
                    ${user.avatar}
                </div>
                <div class="profile-name">${user.name}</div>
                <div class="profile-id">身份证: ${user.id.substring(0, 6)}****${user.id.substring(14)}</div>
                <div class="profile-stats">
                    <div class="profile-stat">
                        <div class="profile-stat-value">${completedCount}</div>
                        <div class="profile-stat-label">已办结</div>
                    </div>
                    <div class="profile-stat">
                        <div class="profile-stat-value">${processingCount}</div>
                        <div class="profile-stat-label">办理中</div>
                    </div>
                    <div class="profile-stat">
                        <div class="profile-stat-value">0</div>
                        <div class="profile-stat-label">待评价</div>
                    </div>
                </div>
            </div>
        `;
    },
    
    renderProgress() {
        const recentApps = AppData.myApplications.slice(0, 3);
        
        if (recentApps.length === 0) {
            return `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>暂无办件记录</p>
                </div>
            `;
        }
        
        return recentApps.map(app => `
            <div class="progress-item">
                <div class="progress-icon ${app.status}">
                    <i class="fas ${this.getStatusIcon(app.status)}"></i>
                </div>
                <div class="progress-content">
                    <div class="progress-title">${app.service}</div>
                    <div class="progress-status">${app.step} · ${app.date}</div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${app.progress}%"></div>
                    </div>
                </div>
            </div>
        `).join('');
    },
    
    getStatusIcon(status) {
        const icons = {
            success: 'fa-check',
            processing: 'fa-spinner',
            pending: 'fa-clock'
        };
        return icons[status] || 'fa-circle';
    }
};
