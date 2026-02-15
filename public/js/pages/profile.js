const ProfilePage = {
    async render(container) {
        const profileRes = await API.users.getProfile();
        
        if (!profileRes.success) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${profileRes.message}</p></div>`;
            return;
        }
        
        const user = profileRes.data;
        
        container.innerHTML = `
            <div class="profile-header">
                <div class="profile-avatar">
                    ${user.avatar ? `<img src="${user.avatar}" alt="头像">` : user.name?.charAt(0) || '用'}
                </div>
                <div class="profile-name">${user.name}</div>
                <div class="profile-id">${user.id_card ? `${user.id_card.substring(0, 6)}****${user.id_card.substring(14)}` : '未绑定身份证'}</div>
                <div class="profile-stats">
                    <div class="profile-stat">
                        <div class="profile-stat-value">${user.stats?.successApplications || 0}</div>
                        <div class="profile-stat-label">已办结</div>
                    </div>
                    <div class="profile-stat">
                        <div class="profile-stat-value">${user.stats?.processingApplications || 0}</div>
                        <div class="profile-stat-label">办理中</div>
                    </div>
                    <div class="profile-stat">
                        <div class="profile-stat-value">${user.stats?.totalAppointments || 0}</div>
                        <div class="profile-stat-label">预约数</div>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <div class="card">
                    <div class="card-body" style="padding: 0;">
                        <a href="#" class="menu-item" data-page="applications">
                            <div class="menu-icon service-icon blue">
                                <i class="fas fa-file-alt"></i>
                            </div>
                            <span class="menu-text">我的办件</span>
                            ${user.stats?.totalApplications ? `<span class="tag tag-blue">${user.stats.totalApplications}</span>` : ''}
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <a href="#" class="menu-item" data-page="appointments">
                            <div class="menu-icon service-icon green">
                                <i class="fas fa-calendar-alt"></i>
                            </div>
                            <span class="menu-text">我的预约</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <a href="#" class="menu-item" data-page="messages">
                            <div class="menu-icon service-icon orange">
                                <i class="fas fa-bell"></i>
                            </div>
                            <span class="menu-text">消息通知</span>
                            ${user.stats?.unreadMessages ? `<span class="tag tag-red">${user.stats.unreadMessages}</span>` : ''}
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <a href="#" class="menu-item" data-page="consultations">
                            <div class="menu-icon service-icon purple">
                                <i class="fas fa-question-circle"></i>
                            </div>
                            <span class="menu-text">咨询投诉</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <div class="card">
                    <div class="card-body" style="padding: 0;">
                        <a href="#" class="menu-item" onclick="ProfilePage.showEditProfile()">
                            <div class="menu-icon service-icon cyan">
                                <i class="fas fa-user-edit"></i>
                            </div>
                            <span class="menu-text">编辑资料</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <a href="#" class="menu-item" onclick="ProfilePage.showChangePassword()">
                            <div class="menu-icon service-icon red">
                                <i class="fas fa-lock"></i>
                            </div>
                            <span class="menu-text">修改密码</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                        <a href="#" class="menu-item" onclick="ProfilePage.showServiceCenters()">
                            <div class="menu-icon service-icon green">
                                <i class="fas fa-map-marker-alt"></i>
                            </div>
                            <span class="menu-text">办事网点</span>
                            <i class="fas fa-chevron-right menu-arrow"></i>
                        </a>
                    </div>
                </div>
            </div>
            
            <div class="section">
                <button class="btn btn-danger btn-block" onclick="App.logout()">
                    <i class="fas fa-sign-out-alt"></i> 退出登录
                </button>
            </div>
        `;
        
        Router.bindNavEvents();
    },
    
    showEditProfile() {
        const user = Store.user;
        
        Modal.show({
            title: '编辑资料',
            content: `
                <div class="form-group">
                    <label>姓名</label>
                    <input type="text" class="form-input" id="edit-name" value="${user?.name || ''}">
                </div>
                <div class="form-group">
                    <label>手机号</label>
                    <input type="tel" class="form-input" id="edit-phone" value="${user?.phone || ''}">
                </div>
                <div class="form-group">
                    <label>邮箱</label>
                    <input type="email" class="form-input" id="edit-email" value="${user?.email || ''}">
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="save-profile-btn">保存</button>
            `
        });
        
        document.getElementById('save-profile-btn').addEventListener('click', async () => {
            const name = document.getElementById('edit-name').value.trim();
            const phone = document.getElementById('edit-phone').value.trim();
            const email = document.getElementById('edit-email').value.trim();
            
            const res = await API.users.updateProfile({ name, phone, email });
            
            if (res.success) {
                Toast.success('保存成功');
                Store.setUser({ ...user, name, phone, email });
                Modal.hide();
                Router.navigate('profile');
            } else {
                Toast.error(res.message);
            }
        });
    },
    
    showChangePassword() {
        Modal.show({
            title: '修改密码',
            content: `
                <div class="form-group">
                    <label>原密码</label>
                    <input type="password" class="form-input" id="old-password" placeholder="请输入原密码">
                </div>
                <div class="form-group">
                    <label>新密码</label>
                    <input type="password" class="form-input" id="new-password" placeholder="请输入新密码">
                </div>
                <div class="form-group">
                    <label>确认密码</label>
                    <input type="password" class="form-input" id="confirm-password" placeholder="请再次输入新密码">
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="change-password-btn">确认修改</button>
            `
        });
        
        document.getElementById('change-password-btn').addEventListener('click', async () => {
            const oldPassword = document.getElementById('old-password').value;
            const newPassword = document.getElementById('new-password').value;
            const confirmPassword = document.getElementById('confirm-password').value;
            
            if (!oldPassword || !newPassword || !confirmPassword) {
                Toast.error('请填写完整信息');
                return;
            }
            
            if (newPassword !== confirmPassword) {
                Toast.error('两次输入的密码不一致');
                return;
            }
            
            if (newPassword.length < 6) {
                Toast.error('密码长度不能少于6位');
                return;
            }
            
            const res = await API.auth.updatePassword({ oldPassword, newPassword });
            
            if (res.success) {
                Toast.success('密码修改成功');
                Modal.hide();
            } else {
                Toast.error(res.message);
            }
        });
    },
    
    async showServiceCenters() {
        const res = await API.users.getCenters();
        const centers = res.success ? res.data : [];
        
        Modal.show({
            title: '办事网点',
            content: centers.length > 0 ? `
                <div style="max-height: 400px; overflow-y: auto;">
                    ${centers.map(center => `
                        <div style="padding: 16px; border-bottom: 1px solid var(--border-color);">
                            <div style="font-weight: 600; margin-bottom: 8px;">${center.name}</div>
                            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">
                                <i class="fas fa-map-marker-alt"></i> ${center.address}
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 4px;">
                                <i class="fas fa-phone"></i> ${center.phone}
                            </div>
                            <div style="font-size: 13px; color: var(--text-secondary);">
                                <i class="fas fa-clock"></i> ${center.working_hours}
                            </div>
                        </div>
                    `).join('')}
                </div>
            ` : '<div class="empty-state"><p>暂无网点信息</p></div>',
            footer: `<button class="btn btn-primary" onclick="Modal.hide()">关闭</button>`
        });
    }
};
