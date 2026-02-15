const AdminUsers = {
    page: 1,
    
    async render(container) {
        container.innerHTML = `
            <div class="admin-card">
                <div class="admin-card-header">
                    <h3 class="admin-card-title">用户列表</h3>
                </div>
                <div class="admin-card-body">
                    <div style="overflow-x: auto;">
                        <table class="data-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>用户名</th>
                                    <th>姓名</th>
                                    <th>手机号</th>
                                    <th>角色</th>
                                    <th>注册时间</th>
                                    <th>操作</th>
                                </tr>
                            </thead>
                            <tbody id="users-table-body">
                                <tr><td colspan="7" style="text-align: center;"><div class="loading" style="padding: 20px;"></div></td></tr>
                            </tbody>
                        </table>
                    </div>
                    
                    <div class="pagination" id="users-pagination"></div>
                </div>
            </div>
        `;
        
        await this.loadUsers();
    },
    
    async loadUsers() {
        const tbody = document.getElementById('users-table-body');
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">用户管理功能开发中...</td></tr>';
    }
};
