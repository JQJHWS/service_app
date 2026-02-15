const Modal = {
    container: null,
    
    init() {
        this.container = document.getElementById('modal-container');
    },
    
    show(options) {
        const { title, content, footer, onClose } = options;
        
        const modalHtml = `
            <div class="modal-overlay active" id="modal-overlay">
                <div class="modal">
                    <div class="modal-header">
                        <h3 class="modal-title">${title || ''}</h3>
                        <button class="modal-close" onclick="Modal.hide()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${content || ''}
                    </div>
                    ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
                </div>
            </div>
        `;
        
        this.container.innerHTML = modalHtml;
        
        const overlay = document.getElementById('modal-overlay');
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                this.hide();
            }
        });
        
        document.body.style.overflow = 'hidden';
    },
    
    hide() {
        this.container.innerHTML = '';
        document.body.style.overflow = '';
    },
    
    confirm(message, onConfirm) {
        this.show({
            title: '确认',
            content: `<p style="text-align: center; padding: 20px 0;">${message}</p>`,
            footer: `
                <button class="btn btn-secondary" onclick="Modal.hide()">取消</button>
                <button class="btn btn-primary" id="confirm-btn">确定</button>
            `
        });
        
        document.getElementById('confirm-btn').addEventListener('click', () => {
            this.hide();
            if (onConfirm) onConfirm();
        });
    },
    
    alert(message, type = 'info') {
        const icons = {
            info: 'fa-info-circle',
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle'
        };
        
        this.show({
            title: '提示',
            content: `
                <div style="text-align: center; padding: 20px 0;">
                    <i class="fas ${icons[type]}" style="font-size: 48px; color: var(--primary-color); margin-bottom: 16px;"></i>
                    <p>${message}</p>
                </div>
            `,
            footer: `<button class="btn btn-primary" onclick="Modal.hide()">确定</button>`
        });
    }
};
