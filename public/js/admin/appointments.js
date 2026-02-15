const AdminAppointments = {
    currentDate: '',
    currentStatus: 'all',
    page: 1,
    
    async render(container) {
        const today = new Date().toISOString().split('T')[0];
        this.currentDate = today;
        
        container.innerHTML = `
            <div class="admin-card">
                <div class="admin-card-header">
                    <h3 class="admin-card-title">预约列表</h3>
                </div>
                <div class="admin-card-body">
                    <div class="filter-bar">
                        <input type="date" id="filter-date" value="${today}">
                        <select id="filter-status">
                            <option value="all">全部状态</option>
                            <option value="pending">待办理</option>
                            <option value="completed">已完成</option>
                            <option value="cancelled">已取消</option>
                        </select>
                    </div>
                    
                    <div style="overflow-x: auto;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>预约编号</th>
                                    <th>服务名称</th>
                                    <th>预约人</th>
                                    <th>联系电话</th>
                                    <th>预约日期</th>
                                    <th>预约时段</th>
                                    <th>状态</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody id="appointments-table-body">
                                <tr><td colspan="8" style="text-align: center;"><div class="loading" style="padding: 20px;"></div></td></tr>
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="pagination" id="appointments-pagination"></div>
                </div>
            </div>
        `;
        
        this.bindEvents();
        await this.loadAppointments();
    },
    
    async loadAppointments() {
        const res = await API.appointments.admin.getAll({
            date: this.currentDate,
            status: this.currentStatus,
            page: this.page,
            pageSize: 15
        });
        
        const tbody = document.getElementById('appointments-table-body');
        const pagination = document.getElementById('appointments-pagination');
        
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
        
        tbody.innerHTML = list.map(app => `
            <tr>
                <td>#${app.id}</td>
                <td>${app.service_name}</td>
                <td>${app.contact_name || app.user_name}</td>
                <td>${app.contact_phone || app.user_phone || '-'}</td>
                <td>${app.appointment_date}</td>
                <td>${app.appointment_time}</td>
                <td><span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span></td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-sm btn-secondary" onclick="AdminAppointments.updateStatus(${app.id}, 'completed')">完成</button>
                        <button class="btn btn-sm btn-danger" onclick="AdminAppointments.updateStatus(${app.id}, 'cancelled')">取消</button>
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
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="AdminAppointments.goToPage(${this.page - 1})">上一页</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="AdminAppointments.goToPage(${i})">${i}</button>`;
        }
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="AdminAppointments.goToPage(${this.page + 1})">下一页</button>`;
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadAppointments();
    },
    
    bindEvents() {
        document.getElementById('filter-date').addEventListener('change', (e) => {
            this.currentDate = e.target.value;
            this.page = 1;
            this.loadAppointments();
        });
        
        document.getElementById('filter-status').addEventListener('change', (e) => {
            this.currentStatus = e.target.value;
            this.page = 1;
            this.loadAppointments();
        });
    },
    
    async updateStatus(id, status) {
        const res = await API.appointments.admin.update(id, { status });
        
        if (res.success) {
            Toast.success('更新成功');
            this.loadAppointments();
        } else {
            Toast.error(res.message);
        }
    }
};
