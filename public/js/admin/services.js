const AdminServices = {
    page: 1,
    
    async render(container) {
        container.innerHTML = `
            <div class="admin-card">
                <div class="admin-card-header">
                    <h3 class="admin-card-title">服务列表</h3>
                    <button class="btn btn-primary btn-sm" onclick="AdminServices.showAddModal()">
                        <i class="fas fa-plus"></i> 添加服务
                    </button>
                </div>
                <div class="admin-card-body">
                    <div style="overflow-x: auto;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>服务名称</th>
                                    <th>分类</th>
                                    <th>办理时长</th>
                                    <th>费用</th>
                                    <th>热门</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody id="services-table-body">
                                <tr><td colspan="8" style="text-align: center;"><div class="loading" style="padding: 20px;"></div></td></tr>
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="pagination" id="services-pagination"></div>
                </div>
            </div>
        `;
        
        await this.loadServices();
    },
    
    async loadServices() {
        const res = await API.services.getAll({ page: this.page, pageSize: 15 });
        
        const tbody = document.getElementById('services-table-body');
        const pagination = document.getElementById('services-pagination');
        
        if (!res.success) {
            tbody.innerHTML = `<tr><td colspan="8" style="text-align: center;">${res.message}</td></tr>`;
            return;
        }
        
        const { list, total, pageSize } = res.data;
        
        if (list.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align: center;">暂无数据</td></tr>';
            pagination.innerHTML = '';
            return;
        }
        
        tbody.innerHTML = list.map(service => `
            <tr>
                <td>${service.id}</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div class="service-icon ${service.color}" style="width: 32px; height: 32px; font-size: 14px;">
                            <i class="fas ${service.icon}"></i>
                        </div>
                        ${service.name}
                    </div>
                </td>
                <td>${service.category_name || '-'}</td>
                <td>${service.duration || '-'}</td>
                <td>${service.fee || '免费'}</td>
                <td>${service.is_hot ? '<span class="tag tag-orange">热门</span>' : '-'}</td>
                <td>${service.status === 1 ? '<span class="tag tag-green">启用</span>' : '<span class="tag tag-red">禁用</span>'}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-sm btn-secondary">编辑</button>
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
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="AdminServices.goToPage(${this.page - 1})">上一页</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="AdminServices.goToPage(${i})">${i}</button>`;
        }
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="AdminServices.goToPage(${this.page + 1})">下一页</button>`;
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadServices();
    },
    
    showAddModal() {
        Modal.show({
            title: '添加服务',
            content: `
                <div class="form-group">
                    <label>服务名称</label>
                    <input type="text" class="form-input" id="service-name" placeholder="请输入服务名称">
                </div>
                <div class="form-group">
                    <label>服务分类</label>
                    <select class="form-input" id="service-category">
                        <option value="">请选择分类</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>服务描述</label>
                    <textarea class="form-input" id="service-desc" rows="3"></textarea>
                </div>
                <div class="form-group">
                    <label>办理时长</label>
                    <input type="text" class="form-input" id="service-duration" placeholder="如：3个工作日">
                </div>
                <div class="form-group">
                    <label>收费标准</label>
                    <input type="text" class="form-input" id="service-fee" placeholder="如：免费">
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary">添加</button>
            `
        });
    }
};
