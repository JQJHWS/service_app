const ConsultationsPage = {
    page: 1,
    
    async render(container) {
        const [consultationsRes, servicesRes] = await Promise.all([
            API.users.getConsultations(),
            API.services.getAll({ pageSize: 50 })
        ]);
        
        const consultations = consultationsRes.success ? consultationsRes.data : [];
        const services = servicesRes.success ? servicesRes.data.list : [];
        
        container.innerHTML = `
            <div class="page-header desktop-only">
                <h1 class="page-title">咨询投诉</h1>
            </div>
            
            <div class="card" style="margin-bottom: 16px;">
                <div class="card-header">
                    <h3 class="card-title">提交咨询/投诉</h3>
                </div>
                <div class="card-body">
                    <div class="form-group">
                        <label>咨询类型</label>
                        <select class="form-input" id="consultation-type">
                            <option value="consult">业务咨询</option>
                            <option value="complaint">投诉建议</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>相关服务</label>
                        <select class="form-input" id="consultation-service">
                            <option value="">请选择（选填）</option>
                            ${services.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>标题 *</label>
                        <input type="text" class="form-input" id="consultation-title" placeholder="请输入标题">
                    </div>
                    <div class="form-group">
                        <label>内容 *</label>
                        <textarea class="form-input" id="consultation-content" rows="4" placeholder="请详细描述您的问题或建议"></textarea>
                    </div>
                    <button class="btn btn-primary" id="submit-consultation-btn">
                        <i class="fas fa-paper-plane"></i> 提交
                    </button>
                </div>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">我的咨询记录</h3>
                </div>
                <div class="card-body" id="consultations-list">
                    ${this.renderConsultations(consultations)}
                </div>
            </div>
        `;
        
        this.bindEvents();
    },
    
    renderConsultations(consultations) {
        if (consultations.length === 0) {
            return '<div class="empty-state"><i class="fas fa-comments"></i><p>暂无咨询记录</p></div>';
        }
        
        return consultations.map(c => `
            <div class="consultation-card" style="padding: 16px; border-bottom: 1px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px;">
                    <div style="font-weight: 600;">${c.title}</div>
                    <span class="status-badge ${c.status === 'pending' ? 'status-pending' : 'status-success'}">
                        ${c.status === 'pending' ? '待回复' : '已回复'}
                    </span>
                </div>
                ${c.service_name ? `<div style="font-size: 12px; color: var(--text-light); margin-bottom: 8px;">相关服务：${c.service_name}</div>` : ''}
                <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 12px;">${c.content}</div>
                ${c.reply ? `
                    <div style="background: var(--bg-secondary); padding: 12px; border-radius: var(--radius-md); margin-bottom: 8px;">
                        <div style="font-size: 12px; color: var(--text-light); margin-bottom: 4px;">
                            <i class="fas fa-reply"></i> 官方回复
                        </div>
                        <div style="font-size: 14px;">${c.reply}</div>
                    </div>
                ` : ''}
                <div style="font-size: 12px; color: var(--text-light);">${Utils.formatDateTime(c.created_at)}</div>
            </div>
        `).join('');
    },
    
    bindEvents() {
        document.getElementById('submit-consultation-btn').addEventListener('click', async () => {
            const type = document.getElementById('consultation-type').value;
            const serviceId = document.getElementById('consultation-service').value;
            const title = document.getElementById('consultation-title').value.trim();
            const content = document.getElementById('consultation-content').value.trim();
            
            if (!title) {
                Toast.error('请输入标题');
                return;
            }
            
            if (!content) {
                Toast.error('请输入内容');
                return;
            }
            
            const btn = document.getElementById('submit-consultation-btn');
            btn.disabled = true;
            btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
            
            const res = await API.users.createConsultation({
                serviceId: serviceId || null,
                title,
                content
            });
            
            btn.disabled = false;
            btn.innerHTML = '<i class="fas fa-paper-plane"></i> 提交';
            
            if (res.success) {
                Toast.success('提交成功');
                document.getElementById('consultation-title').value = '';
                document.getElementById('consultation-content').value = '';
                document.getElementById('consultation-service').value = '';
                Router.navigate('consultations');
            } else {
                Toast.error(res.message);
            }
        });
    }
};
