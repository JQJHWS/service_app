const AdminApplications = {
    currentStatus: 'all',
    keyword: '',
    page: 1,
    
    async render(container) {
        container.innerHTML = `
            <div class="admin-card">
                <div class="admin-card-header">
                    <h3 class="admin-card-title">办件列表</h3>
                </div>
                <div class="admin-card-body">
                    <div class="filter-bar">
                        <select id="filter-status">
                            <option value="all">全部状态</option>
                            <option value="pending">待审核</option>
                            <option value="processing">处理中</option>
                            <option value="success">已完成</option>
                            <option value="rejected">已驳回</option>
                            <option value="cancelled">已取消</option>
                        </select>
                        <input type="text" id="filter-keyword" placeholder="搜索服务名称/申请人">
                    </div>
                    
                    <div style="overflow-x: auto;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>申请编号</th>
                                    <th>服务名称</th>
                                    <th>申请人</th>
                                    <th>联系电话</th>
                                    <th>状态</th>
                                    <th>提交时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody id="applications-table-body">
                                <tr><td colspan="7" style="text-align: center;"><div class="loading" style="padding: 20px;"></div></td></tr>
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="pagination" id="applications-pagination"></div>
                </div>
            </div>
        `;
        
        this.bindEvents();
        await this.loadApplications();
    },
    
    async loadApplications() {
        const res = await API.applications.admin.getAll({
            status: this.currentStatus,
            keyword: this.keyword,
            page: this.page,
            pageSize: 15
        });
        
        const tbody = document.getElementById('applications-table-body');
        const pagination = document.getElementById('applications-pagination');
        
        if (!res.success) {
            tbody.innerHTML = `<tr><td colspan="7" style="text-align: center;">${res.message}</td></tr>`;
            return;
        }
        
        const { list, total, pageSize } = res.data;
        
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">暂无数据</td></tr>';
            pagination.innerHTML = '';
            return;
        }
        
        tbody.innerHTML = list.map(app => `
            <tr>
                <td>#${app.id}</td>
                <td>${app.service_name}</td>
                <td>${app.user_name}</td>
                <td>${app.user_phone || '-'}</td>
                <td><span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span></td>
                <td>${Utils.formatDateTime(app.created_at)}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-sm btn-primary" onclick="AdminApplications.viewDetail(${app.id})">查看</button>
                        ${app.status === 'pending' ? `<button class="btn btn-sm btn-secondary" onclick="AdminApplications.process(${app.id})">处理</button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');
        
        const totalPages = Math.ceil(total / pageSize);
        if (totalPages > 1) {
            pagination.innerHTML = this.renderPagination(totalPages);
        } else {
            pagination.innerHTML = '';
        }
    },
    
    renderPagination(totalPages) {
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="AdminApplications.goToPage(${this.page - 1})">上一页</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="AdminApplications.goToPage(${i})">${i}</button>`;
        }
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="AdminApplications.goToPage(${this.page + 1})">下一页</button>`;
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadApplications();
    },
    
    bindEvents() {
        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.currentStatus = e.target.value;
            this.page = 1;
            this.loadApplications();
        });
        
        document.getElementById('filter-keyword').addEventListener('input', Utils.debounce((e) => {
            this.keyword = e.target.value.trim();
            this.page = 1;
            this.loadApplications();
        }, 300));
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
                        <div style="font-size: 18px; font-weight: 600;">${app.service_name}</div>
                        <span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px;">
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">申请人</div>
                            <div>${app.user_name || '-'}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">联系电话</div>
                            <div>${app.user_phone || '-'}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">提交时间</div>
                            <div>${Utils.formatDateTime(app.created_at)}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">当前进度</div>
                            <div>${app.current_step || '-'}</div>
                        </div>
                    </div>
                    
                    ${app.form_data ? `
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">表单信息</div>
                        <div style="background: var(--bg-secondary); padding: 12px; border-radius: var(--radius-md);">
                            ${Object.entries(JSON.parse(app.form_data)).map(([k, v]) => `<div>${k}: ${v}</div>`).join('')}
                        </div>
                    </div>
                    ` : ''}
                    
                    ${app.remark ? `
                    <div>
                        <div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">备注</div>
                        <div>${app.remark}</div>
                    </div>
                    ` : ''}
                </div>
            `,
            footer: `<button class="btn btn-primary" onclick="Modal.hide()">关闭</button>`
        });
    },
    
    async process(id) {
        const res = await API.applications.getById(id);
        
        if (!res.success) {
            Toast.error(res.message);
            return;
        }
        
        const app = res.data;
        
        Modal.show({
            title: '处理办件',
            content: `
                <div style="padding: 8px 0;">
                    <div style="margin-bottom: 16px;">
                        <div style="font-size: 16px; font-weight: 600;">${app.service_name}</div>
                        <div style="font-size: 13px; color: var(--text-secondary);">申请人：${app.user_name}</div>
                    </div>
                    
                    <div class="form-group">
                        <label>处理状态</label>
                        <select class="form-input" id="process-status">
                            <option value="processing">处理中</option>
                            <option value="success">已完成</option>
                            <option value="rejected">驳回</option>
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>当前进度</label>
                        <input type="text" class="form-input" id="process-step" placeholder="如：审核中、制证中、已完成">
                    </div>
                    
                    <div class="form-group">
                        <label>进度百分比</label>
                        <input type="number" class="form-input" id="process-progress" min="0" max="100" value="${app.progress}">
                    </div>
                    
                    <div class="form-group">
                        <label>备注</label>
                        <textarea class="form-input" id="process-remark" rows="3" placeholder="处理备注"></textarea>
                    </div>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="process-submit-btn">提交</button>
            `
        });
        
        document.getElementById('process-submit-btn').addEventListener('click', async () => {
            const status = document.getElementById('process-status').value;
            const currentStep = document.getElementById('process-step').value.trim();
            const progress = parseInt(document.getElementById('process-progress').value) || 0;
            const remark = document.getElementById('process-remark').value.trim();
            
            const submitRes = await API.applications.admin.update(id, {
                status,
                currentStep: currentStep || Utils.getStatusText(status),
                progress,
                remark
            });
            
            if (submitRes.success) {
                Toast.success('处理成功');
                Modal.hide();
                this.loadApplications();
            } else {
                Toast.error(submitRes.message);
            }
        });
    }
};
