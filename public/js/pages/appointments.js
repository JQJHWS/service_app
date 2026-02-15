const AppointmentsPage = {
    currentStatus: 'all',
    page: 1,
    selectedService: null,
    selectedDate: null,
    selectedTime: null,
    
    async render(container) {
        container.innerHTML = `
            <div class="page-header desktop-only">
                <h1 class="page-title">预约办事</h1>
            </div>
            
            <div class="tabs">
                <button class="tab ${this.currentStatus === 'all' ? 'active' : ''}" data-status="all">全部预约</button>
                <button class="tab ${this.currentStatus === 'pending' ? 'active' : ''}" data-status="pending">待办理</button>
                <button class="tab ${this.currentStatus === 'completed' ? 'active' : ''}" data-status="completed">已完成</button>
                <button class="tab ${this.currentStatus === 'cancelled' ? 'active' : ''}" data-status="cancelled">已取消</button>
            </div>
            
            <div style="padding: 16px 0;">
                <button class="btn btn-primary" onclick="AppointmentsPage.showBookingModal()">
                    <i class="fas fa-plus"></i> 新增预约
                </button>
            </div>
            
            <div id="appointments-list">
                <div class="loading"></div>
            </div>
            
            <div class="pagination" id="appointments-pagination"></div>
        `;
        
        this.bindEvents();
        await this.loadAppointments();
    },
    
    async loadAppointments() {
        const container = document.getElementById('appointments-list');
        const pagination = document.getElementById('appointments-pagination');
        
        const res = await API.appointments.getAll({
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
                    <i class="fas fa-calendar-times"></i>
                    <p>暂无预约记录</p>
                </div>
            `;
            pagination.innerHTML = '';
            return;
        }
        
        container.innerHTML = list.map(app => `
            <div class="card appointment-card" style="margin-bottom: 12px;">
                <div class="card-body">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px;">
                        <div>
                            <div style="font-size: 18px; font-weight: 600; margin-bottom: 4px;">${app.service_name}</div>
                            <div style="font-size: 13px; color: var(--text-secondary);">
                                <i class="fas fa-map-marker-alt"></i> ${app.location || '政务服务中心'}
                            </div>
                        </div>
                        <span class="status-badge ${Utils.getStatusClass(app.status)}">${Utils.getStatusText(app.status)}</span>
                    </div>
                    
                    <div style="display: flex; gap: 24px; margin-bottom: 12px;">
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">预约日期</div>
                            <div style="font-size: 16px; font-weight: 500;">${app.appointment_date}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">预约时段</div>
                            <div style="font-size: 16px; font-weight: 500;">${app.appointment_time}</div>
                        </div>
                        <div>
                            <div style="font-size: 12px; color: var(--text-light);">联系人</div>
                            <div style="font-size: 16px; font-weight: 500;">${app.contact_name || '-'}</div>
                        </div>
                    </div>
                    
                    ${app.status === 'pending' ? `
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-sm btn-danger" onclick="AppointmentsPage.cancelAppointment(${app.id})">取消预约</button>
                    </div>
                    ` : ''}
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
        let html = `<button ${this.page === 1 ? 'disabled' : ''} onclick="AppointmentsPage.goToPage(${this.page - 1})">上一页</button>`;
        for (let i = 1; i <= totalPages; i++) {
            html += `<button class="${i === this.page ? 'active' : ''}" onclick="AppointmentsPage.goToPage(${i})">${i}</button>`;
        }
        html += `<button ${this.page === totalPages ? 'disabled' : ''} onclick="AppointmentsPage.goToPage(${this.page + 1})">下一页</button>`;
        return html;
    },
    
    goToPage(page) {
        this.page = page;
        this.loadAppointments();
    },
    
    bindEvents() {
        document.querySelectorAll('.tab[data-status]').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentStatus = tab.dataset.status;
                this.page = 1;
                this.loadAppointments();
            });
        });
    },
    
    async showBookingModal() {
        const servicesRes = await API.services.getAll({ pageSize: 100 });
        const services = servicesRes.success ? servicesRes.data.list : [];
        
        this.selectedService = null;
        this.selectedDate = null;
        this.selectedTime = null;
        
        Modal.show({
            title: '新增预约',
            content: `
                <div class="form-group">
                    <label>选择服务 *</label>
                    <select class="form-input" id="booking-service">
                        <option value="">请选择服务</option>
                        ${services.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>预约日期 *</label>
                    <input type="date" class="form-input" id="booking-date" min="${this.getMinDate()}">
                </div>
                <div class="form-group">
                    <label>预约时段 *</label>
                    <div id="time-slots-container">
                        <p style="color: var(--text-secondary);">请先选择服务和日期</p>
                    </div>
                </div>
                <div class="form-group">
                    <label>联系人 *</label>
                    <input type="text" class="form-input" id="booking-name" value="${Store.user?.name || ''}">
                </div>
                <div class="form-group">
                    <label>联系电话 *</label>
                    <input type="tel" class="form-input" id="booking-phone">
                </div>
                <div class="form-group">
                    <label>备注</label>
                    <textarea class="form-input" id="booking-remark" rows="2"></textarea>
                </div>
            `,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="submit-booking-btn">提交预约</button>
            `
        });
        
        document.getElementById('booking-service').addEventListener('change', (e) => {
            this.selectedService = e.target.value;
            this.loadTimeSlots();
        });
        
        document.getElementById('booking-date').addEventListener('change', (e) => {
            this.selectedDate = e.target.value;
            this.loadTimeSlots();
        });
        
        document.getElementById('submit-booking-btn').addEventListener('click', () => this.submitBooking());
    },
    
    getMinDate() {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    },
    
    async loadTimeSlots() {
        const container = document.getElementById('time-slots-container');
        
        if (!this.selectedService || !this.selectedDate) {
            container.innerHTML = '<p style="color: var(--text-secondary);">请先选择服务和日期</p>';
            return;
        }
        
        container.innerHTML = '<div class="loading" style="padding: 20px;"></div>';
        
        const res = await API.appointments.getSlots(this.selectedService, this.selectedDate);
        
        if (!res.success) {
            container.innerHTML = '<p style="color: var(--text-secondary);">加载失败</p>';
            return;
        }
        
        container.innerHTML = `
            <div class="time-slots" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;">
                ${res.data.map(slot => `
                    <button class="time-slot btn ${slot.available ? 'btn-secondary' : ''}" 
                            style="padding: 10px; font-size: 13px; ${!slot.available ? 'opacity: 0.5; cursor: not-allowed;' : ''}"
                            data-time="${slot.time}"
                            ${!slot.available ? 'disabled' : ''}>
                        ${slot.time}
                        <br><small>${slot.available ? `余${slot.remaining}` : '已满'}</small>
                    </button>
                `).join('')}
            </div>
        `;
        
        container.querySelectorAll('.time-slot:not([disabled])').forEach(btn => {
            btn.addEventListener('click', () => {
                container.querySelectorAll('.time-slot').forEach(b => b.classList.remove('btn-primary'));
                btn.classList.remove('btn-secondary');
                btn.classList.add('btn-primary');
                this.selectedTime = btn.dataset.time;
            });
        });
    },
    
    async submitBooking() {
        const serviceId = document.getElementById('booking-service').value;
        const date = document.getElementById('booking-date').value;
        const name = document.getElementById('booking-name').value.trim();
        const phone = document.getElementById('booking-phone').value.trim();
        const remark = document.getElementById('booking-remark').value.trim();
        
        if (!serviceId) {
            Toast.error('请选择服务');
            return;
        }
        
        if (!date) {
            Toast.error('请选择预约日期');
            return;
        }
        
        if (!this.selectedTime) {
            Toast.error('请选择预约时段');
            return;
        }
        
        if (!name) {
            Toast.error('请输入联系人');
            return;
        }
        
        if (!phone) {
            Toast.error('请输入联系电话');
            return;
        }
        
        const btn = document.getElementById('submit-booking-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        
        const res = await API.appointments.create({
            serviceId,
            appointmentDate: date,
            appointmentTime: this.selectedTime,
            contactName: name,
            contactPhone: phone,
            remark
        });
        
        btn.disabled = false;
        btn.innerHTML = '提交预约';
        
        if (res.success) {
            Toast.success('预约成功');
            Modal.hide();
            this.loadAppointments();
        } else {
            Toast.error(res.message);
        }
    },
    
    async cancelAppointment(id) {
        Modal.confirm('确定要取消该预约吗？', async () => {
            const res = await API.appointments.cancel(id);
            
            if (res.success) {
                Toast.success('预约已取消');
                this.loadAppointments();
            } else {
                Toast.error(res.message);
            }
        });
    }
};
