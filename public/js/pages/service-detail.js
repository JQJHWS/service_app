const ServiceDetailPage = {
    service: null,
    uploadedFiles: [],
    
    async render(container, serviceId) {
        if (!serviceId) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>服务不存在</p></div>';
            return;
        }
        
        const res = await API.services.getById(serviceId);
        
        if (!res.success) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>${res.message}</p></div>`;
            return;
        }
        
        this.service = res.data;
        
        container.innerHTML = `
            <div class="page-header desktop-only">
                <button class="btn btn-secondary" onclick="Router.back()">
                    <i class="fas fa-arrow-left"></i> 返回
                </button>
                <h1 class="page-title">${this.service.name}</h1>
            </div>
            
            <div class="card">
                <div class="card-body">
                    <div class="detail-header" style="border: none; padding: 0; margin-bottom: 20px;">
                        <div class="detail-title">${this.service.name}</div>
                        <div class="detail-meta">
                            <span><i class="fas fa-clock"></i> ${this.service.duration || '即时办理'}</span>
                            <span><i class="fas fa-yen-sign"></i> ${this.service.fee || '免费'}</span>
                        </div>
                    </div>
                    
                    <p style="color: var(--text-secondary); line-height: 1.8;">${this.service.description || ''}</p>
                </div>
            </div>
            
            <div class="card" style="margin-top: 16px;">
                <div class="card-header">
                    <h3 class="card-title">所需材料</h3>
                </div>
                <div class="card-body">
                    ${this.renderMaterials()}
                </div>
            </div>
            
            <div class="card" style="margin-top: 16px;">
                <div class="card-header">
                    <h3 class="card-title">办理流程</h3>
                </div>
                <div class="card-body">
                    ${this.renderSteps()}
                </div>
            </div>
            
            ${Store.isLoggedIn() ? `
            <div class="card" style="margin-top: 16px;">
                <div class="card-header">
                    <h3 class="card-title">在线办理</h3>
                </div>
                <div class="card-body">
                    ${this.renderForm()}
                </div>
            </div>
            
            <div style="padding: 20px 0;">
                <button class="btn btn-primary btn-lg btn-block" id="submit-application-btn">
                    <i class="fas fa-paper-plane"></i> 提交申请
                </button>
            </div>
            ` : `
            <div class="card" style="margin-top: 16px;">
                <div class="card-body" style="text-align: center; padding: 40px;">
                    <p style="margin-bottom: 16px;">请登录后办理业务</p>
                    <button class="btn btn-primary" onclick="App.showLogin()">立即登录</button>
                </div>
            </div>
            `}
        `;
        
        this.bindEvents();
    },
    
    renderMaterials() {
        const materials = this.service.materials || [];
        
        if (materials.length === 0) {
            return '<p style="color: var(--text-secondary);">暂无材料要求</p>';
        }
        
        return `
            <ul style="padding-left: 20px; color: var(--text-secondary);">
                ${materials.map(m => `<li style="margin-bottom: 8px;">${m}</li>`).join('')}
            </ul>
        `;
    },
    
    renderSteps() {
        const steps = [
            { title: '提交申请', desc: '在线填写申请表并上传材料' },
            { title: '审核受理', desc: '工作人员审核申请材料' },
            { title: '办理中', desc: '相关部门办理业务' },
            { title: '办结', desc: '业务办理完成' }
        ];
        
        return `
            <div class="step-list">
                ${steps.map((step, index) => `
                    <div class="step-item ${index === 0 ? 'active' : ''}">
                        <div class="step-title">${index + 1}. ${step.title}</div>
                        <div class="step-desc">${step.desc}</div>
                    </div>
                `).join('')}
            </div>
        `;
    },
    
    renderForm() {
        return `
            <div class="form-group">
                <label>申请人姓名 *</label>
                <input type="text" class="form-input" id="applicant-name" value="${Store.user?.name || ''}" required>
            </div>
            <div class="form-group">
                <label>联系电话 *</label>
                <input type="tel" class="form-input" id="applicant-phone" placeholder="请输入联系电话" required>
            </div>
            <div class="form-group">
                <label>办理类型</label>
                <select class="form-input" id="application-type">
                    <option value="">请选择办理类型</option>
                    <option value="new">首次办理</option>
                    <option value="renew">换领</option>
                    <option value="reissue">补领</option>
                </select>
            </div>
            <div class="form-group">
                <label>上传材料</label>
                <div class="file-upload" id="file-upload-area">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>点击或拖拽上传文件</p>
                    <p style="font-size: 12px; color: var(--text-light);">支持 jpg、png、pdf 格式，单个文件不超过10MB</p>
                </div>
                <input type="file" id="file-input" style="display: none;" accept=".jpg,.jpeg,.png,.pdf" multiple>
                <div class="file-list" id="file-list"></div>
            </div>
            <div class="form-group">
                <label>备注说明</label>
                <textarea class="form-input" id="application-remark" placeholder="请输入备注信息（选填）" rows="3"></textarea>
            </div>
        `;
    },
    
    bindEvents() {
        const fileUploadArea = document.getElementById('file-upload-area');
        const fileInput = document.getElementById('file-input');
        
        if (fileUploadArea && fileInput) {
            fileUploadArea.addEventListener('click', () => fileInput.click());
            
            fileUploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                fileUploadArea.style.borderColor = 'var(--primary-color)';
            });
            
            fileUploadArea.addEventListener('dragleave', () => {
                fileUploadArea.style.borderColor = 'var(--border-color)';
            });
            
            fileUploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                fileUploadArea.style.borderColor = 'var(--border-color)';
                this.handleFiles(e.dataTransfer.files);
            });
            
            fileInput.addEventListener('change', (e) => {
                this.handleFiles(e.target.files);
            });
        }
        
        const submitBtn = document.getElementById('submit-application-btn');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => this.submitApplication());
        }
    },
    
    async handleFiles(files) {
        const fileList = document.getElementById('file-list');
        
        for (const file of files) {
            if (file.size > 10 * 1024 * 1024) {
                Toast.error(`${file.name} 文件过大，请选择10MB以内的文件`);
                continue;
            }
            
            Toast.info(`正在上传 ${file.name}...`);
            const res = await API.uploadFile(file);
            
            if (res.success) {
                this.uploadedFiles.push({
                    id: res.data.id,
                    name: res.data.originalName,
                    url: res.data.url
                });
                
                fileList.innerHTML += `
                    <div class="file-item" data-file-id="${res.data.id}">
                        <i class="fas fa-file"></i>
                        <span class="file-name">${res.data.originalName}</span>
                        <span class="remove-btn" onclick="ServiceDetailPage.removeFile(${res.data.id})">
                            <i class="fas fa-times"></i>
                        </span>
                    </div>
                `;
                
                Toast.success(`${file.name} 上传成功`);
            } else {
                Toast.error(`${file.name} 上传失败`);
            }
        }
    },
    
    removeFile(fileId) {
        this.uploadedFiles = this.uploadedFiles.filter(f => f.id !== fileId);
        const fileItem = document.querySelector(`.file-item[data-file-id="${fileId}"]`);
        if (fileItem) {
            fileItem.remove();
        }
    },
    
    async submitApplication() {
        const name = document.getElementById('applicant-name')?.value?.trim();
        const phone = document.getElementById('applicant-phone')?.value?.trim();
        const type = document.getElementById('application-type')?.value;
        const remark = document.getElementById('application-remark')?.value?.trim();
        
        if (!name) {
            Toast.error('请输入申请人姓名');
            return;
        }
        
        if (!phone) {
            Toast.error('请输入联系电话');
            return;
        }
        
        if (!Utils.validatePhone(phone)) {
            Toast.error('请输入正确的手机号');
            return;
        }
        
        const submitBtn = document.getElementById('submit-application-btn');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
        
        const res = await API.applications.create({
            serviceId: this.service.id,
            formData: { name, phone, type },
            materials: this.uploadedFiles,
            remark
        });
        
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> 提交申请';
        
        if (res.success) {
            Toast.success('申请提交成功！');
            setTimeout(() => {
                Router.navigate('applications');
            }, 1500);
        } else {
            Toast.error(res.message || '提交失败');
        }
    }
};
