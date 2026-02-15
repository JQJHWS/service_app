const ApplicationsPage = {
    currentStatus: 'all',
    page: 1,
    
    async render(container) {
        container.innerHTML = `
            <div class="page-header desktop-only">
                <h1 class="page-title">我的办件</h1>
            </div>
            
            <div class="tabs">
                <button class="tab ${this.currentStatus === 'all' ? 'active' : ''}" data-status="all">全部</button>
                <button class="tab ${this.currentStatus === 'pending' ? 'active' : ''}" data-status="pending">待审核</button>
                <button class="tab ${this.currentStatus === 'processing' ? 'active' : ''}" data-status="processing">处理中</button>
                <button class="tab ${this.currentStatus === 'success' ? 'active' : ''}" data-status="success">已完成</button>
            </div>
            
            <div id="applications-list">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="applications-pagination"></div>
        `;
        
        this.bindEvents();
        await this.loadApplications();
    },
    
    async loadApplications() {
        const container = document.getElementById('applications-list');
        const pagination = document.getElementById('applications-pagination');
        
        const res = await API.applications.getAll({
            status: this.currentStatus,
            page: this.page,
            pageSize: 10
        });
        
        if (!res.success) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${res.message}</p></div>`;
            return;
        }
        
        const { list, total, pageSize } = res.data;
        
        if (list.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>暂无办件记录</p>
                    <a href="#" class="btn btn-primary" style="margin-top: 16px;" data-page="services">去办理</a>
                </div>
            `;
            pagination.innerHTML = '';
            Router.bindNavEvents();
            return;
        }
        
        container.innerHTML = list.map(app => `
            <div class="card application-card" style="margin-bottom: 12px;">
                <div class="card-body">
                    <div class="application-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div class="service-icon ${app.color || 'blue'}" style="width: 40px; height: 40px; font-size: 16px;">
                                <i class="fas ${app.icon || 'fa-file-alt'}"></i>
                            </div>
                            <div>
                                <div class="application-title" style="font-weight: 600;">${app.service_name}</div>
                                <div style="font-size: 12px; color: var(--text-light);">提交时间：${Utils.formatDateTime(app.created_at)}</div>
                            </div>
                        </div>
                        <span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span>
                    </div>
                    
                    <div style="margin-bottom: 12px;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                            <span style="font-size: 13px; color: var(--text-secondary);">当前进度：${app.current_step || '-'}</span>
                            <span style="font-size: 13px; color: var(--primary-color);">${app.progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${app.progress}%"></div>
                        </div>
                    </div>
                    
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-secondary" onclick="ApplicationsPage.viewDetail(${app.id})">查看详情</button>
                        ${app.status === 'pending' ? `<button class="btn btn-sm btn-danger" onclick="ApplicationsPage.cancelApplication(${app.id})">取消申请</button>` : ''}
                        ${app.status === 'success' ? `<button class="btn btn-sm btn-primary" onclick="ApplicationsPage.review(${app.id})">评价</button>` : ''}
                    </div>
                </div>
            </div>
        `).join('');
        
        const totalPages = Math.ceil(total / pageSize);
        if (totalPages > 1) {
            pagination.innerHTML = this.renderPagination(totalPages);
        } else {
            pagination.innerHTML = '';
        }
    },
    
    renderPagination(totalPages) {
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="ApplicationsPage.goToPage(${this.page - 1})">上一页</button>`;
        
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="ApplicationsPage.goToPage(${i})">${i}</button>`;
        }
        
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="ApplicationsPage.goToPage(${this.page + 1})">下一页</button>`;
        
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadApplications();
    },
    
    bindEvents() {
        document.querySelectorAll('.tab[data-status]').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentStatus = tab.dataset.status;
                this.page = 1;
                this.loadApplications();
            });
        });
    },
    
    async viewDetail(id) {
        const res = await API.applications.getById(id);
        
        if (!res.success) {
            Toast.error(res.message);
            return;
        }
        
        const app = res.data;
        
        Modal.show({
            title: '办件详情',
            content: `
                <div style="padding: 8px 0;">
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 18px; font-weight: 600; margin-bottom: 8px;">${app.service_name}</div>
                        <span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span>
                    </div>
                    
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">办理进度</div>
                        <div class="progress-bar" style="height: 8px;">
                            <div class="progress-fill" style="width: ${app.progress}%"></div>
                        </div>
                        <div style="font-size: 12px; color: var(--text-secondary); margin-top: 4px;">${app.current_step || '-'}</div>
                    </div>
                    
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">办理信息</div>
                        <div style="font-size: 14px; line-height: 2;">
                            <div>办理时长：${app.duration || '-'}</div>
                            <div>收费标准：${app.fee || '免费'}</div>
                            <div>提交时间：${Utils.formatDateTime(app.created_at)}</div>
                            ${app.completed_at ? `<div>完成时间：${Utils.formatDateTime(app.completed_at)}</div>` : ''}
                        </div>
                    </div>
                    
                    ${app.remark ? `
                    <div>
                        <div style="font-size: 13px; color: var(--text-secondary); margin-bottom: 8px;">备注</div>
                        <div style="font-size: 14px; color: var(--text-primary);">${app.remark}</div>
                    </div>
                    ` : ''}
                </div>
            `,
            footer: `<button class="btn btn-primary" onclick="Modal.hide()">关闭</button>`
        });
    },
    
    async cancelApplication(id) {
        Modal.confirm('确定要取消该申请吗？', async () => {
            const res = await API.applications.cancel(id);
            
            if (res.success) {
                Toast.success('申请已取消');
                this.loadApplications();
            } else {
                Toast.error(res.message);
            }
        });
    },
    
    review(applicationId) {
        let rating = 5;
        
        Modal.show({
            title: '服务评价',
            content: `
                <div style="text-align: center; padding: 20px 0;">
                    <div class="review-stars" id="review-stars" style="font-size: 32px; margin-bottom: 16px; cursor: pointer;">
                        ${Utils.generateStars(rating)}
                    </div>
                    <textarea class="form-input" id="review-content" placeholder="请输入您的评价内容（选填）" rows="4" style="margin-top: 16px;"></textarea>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="submit-review-btn">提交评价</button>
            `
        });
        
        const starsContainer = document.getElementById('review-stars');
        starsContainer.addEventListener('click', (e) => {
            const star = e.target.closest('i');
            if (star) {
                const index = Array.from(starsContainer.children).indexOf(star);
                rating = index + 1;
                starsContainer.innerHTML = Utils.generateStars(rating);
            }
        });
        
        document.getElementById('submit-review-btn').addEventListener('click', async () => {
            const content = document.getElementById('review-content').value.trim();
            
            const res = await API.users.createReview({
                applicationId,
                rating,
                content
            });
            
            if (res.success) {
                Toast.success('评价成功');
                Modal.hide();
                this.loadApplications();
            } else {
                Toast.error(res.message);
            }
        });
    }
};
