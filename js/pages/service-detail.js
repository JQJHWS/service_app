const ServiceDetailPage = {
    currentService: null,
    
    render(container, serviceId) {
        this.currentService = AppData.services.find(s => s.id === parseInt(serviceId));
        
        if (!this.currentService) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>服务不存在</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="detail-header">
                <div class="detail-title">${this.currentService.name}</div>
                <div class="detail-meta">
                    <span><i class="fas fa-clock"></i> ${this.currentService.duration}</span>
                    <span><i class="fas fa-yen-sign"></i> ${this.currentService.fee}</span>
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-section-title">服务说明</div>
                <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.6;">
                    ${this.currentService.desc}
                </p>
            </div>
            
            <div class="detail-section">
                <div class="detail-section-title">所需材料</div>
                <ul style="padding-left: 20px; font-size: 14px; color: var(--text-secondary);">
                    ${this.currentService.materials.map(m => `<li style="margin-bottom: 8px;">${m}</li>`).join('')}
                </ul>
            </div>
            
            <div class="detail-section">
                <div class="detail-section-title">办理流程</div>
                <div class="step-list">
                    ${this.renderSteps()}
                </div>
            </div>
            
            <div class="detail-section">
                <div class="detail-section-title">在线办理</div>
                ${this.renderForm()}
            </div>
            
            <div style="height: 80px;"></div>
            
            <div class="detail-actions">
                <button class="btn btn-outline" onclick="Router.back()">
                    <i class="fas fa-arrow-left"></i> 返回
                </button>
                <button class="btn btn-primary" id="submit-btn">
                    <i class="fas fa-paper-plane"></i> 提交申请
                </button>
            </div>
        `;
        
        this.bindEvents();
    },
    
    renderSteps() {
        const steps = AppData.steps[this.currentService.category] || AppData.steps.default;
        return steps.map((step, index) => `
            <div class="step-item">
                <div class="step-title">${index + 1}. ${step.title}</div>
                <div class="step-desc">${step.desc}</div>
            </div>
        `).join('');
    },
    
    renderForm() {
        return `
            <div class="form-group">
                <label class="form-label">申请人姓名 *</label>
                <input type="text" class="form-input" value="${AppData.user.name}" readonly>
            </div>
            <div class="form-group">
                <label class="form-label">身份证号 *</label>
                <input type="text" class="form-input" value="${AppData.user.id}" readonly>
            </div>
            <div class="form-group">
                <label class="form-label">联系电话 *</label>
                <input type="tel" class="form-input" placeholder="请输入联系电话" value="${AppData.user.phone}">
            </div>
            <div class="form-group">
                <label class="form-label">办理类型</label>
                <select class="form-input form-select">
                    <option value="">请选择办理类型</option>
                    <option value="new">首次办理</option>
                    <option value="renew">换领</option>
                    <option value="reissue">补领</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">上传材料</label>
                <div class="file-upload">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>点击或拖拽上传文件</p>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">备注说明</label>
                <textarea class="form-input form-textarea" placeholder="请输入备注信息（选填）"></textarea>
            </div>
        `;
    },
    
    bindEvents() {
        const submitBtn = document.getElementById('submit-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                this.handleSubmit();
            });
        }
    },
    
    handleSubmit() {
        const btn = document.getElementById('submit-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        
        setTimeout(() => {
            alert('申请提交成功！您可以在"我的办件"中查看进度。');
            
            AppData.myApplications.unshift({
                id: Date.now(),
                service: this.currentService.name,
                status: 'pending',
                progress: 10,
                date: new Date().toISOString().split('T')[0],
                step: '已提交'
            });
            
            AppData.messages.unshift({
                id: Date.now(),
                title: `${this.currentService.name}申请已提交`,
                content: `您的${this.currentService.name}申请已成功提交，工作人员将在1-3个工作日内审核。`,
                time: '刚刚',
                read: false,
                type: 'progress'
            });
            
            Router.navigate('profile');
        }, 1500);
    }
};
