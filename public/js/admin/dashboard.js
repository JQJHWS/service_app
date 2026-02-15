const AdminDashboard = {
    charts: {},
    
    async render(container) {
        const overviewRes = await API.statistics.getOverview();
        const overview = overviewRes.success ? overviewRes.data : {};
        
        container.innerHTML = `
            <div class="stat-cards">
                <div class="stat-card">
                    <div class="stat-card-header">
                        <div>
                            <div class="stat-value">${overview.totalUsers || 0}</div>
                            <div class="stat-label">注册用户</div>
                        </div>
                        <div class="stat-card-icon blue">
                            <i class="fas fa-users"></i>
                        </div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header">
                        <div>
                            <div class="stat-value">${overview.totalApplications || 0}</div>
                            <div class="stat-label">总办件数</div>
                        </div>
                        <div class="stat-card-icon green">
                            <i class="fas fa-file-alt"></i>
                        </div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header">
                        <div>
                            <div class="stat-value">${overview.pendingApplications || 0}</div>
                            <div class="stat-label">待审核</div>
                        </div>
                        <div class="stat-card-icon orange">
                            <i class="fas fa-clock"></i>
                        </div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-card-header">
                        <div>
                            <div class="stat-value">${overview.todayApplications || 0}</div>
                            <div class="stat-label">今日新增</div>
                        </div>
                        <div class="stat-card-icon purple">
                            <i class="fas fa-chart-line"></i>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px;">
                <div class="admin-card">
                    <div class="admin-card-header">
                        <h3 class="admin-card-title">近7日办件趋势</h3>
                    </div>
                    <div class="admin-card-body">
                        <div class="chart-container">
                            <canvas id="daily-chart"></canvas>
                        </div>
                    </div>
                </div>
                
                <div class="admin-card">
                    <div class="admin-card-header">
                        <h3 class="admin-card-title">办件状态分布</h3>
                    </div>
                    <div class="admin-card-body">
                        <div class="chart-container">
                            <canvas id="status-chart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-top: 24px;">
                <div class="admin-card">
                    <div class="admin-card-header">
                        <h3 class="admin-card-title">热门服务排行</h3>
                    </div>
                    <div class="admin-card-body">
                        <div id="hot-services-list"></div>
                    </div>
                </div>
                
                <div class="admin-card">
                    <div class="admin-card-header">
                        <h3 class="admin-card-title">各类别办件统计</h3>
                    </div>
                    <div class="admin-card-body">
                        <div class="chart-container" style="height: 250px;">
                            <canvas id="category-chart"></canvas>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        await this.loadCharts();
    },
    
    async loadCharts() {
        const dailyRes = await API.statistics.getDaily(7);
        if (dailyRes.success) {
            this.renderDailyChart(dailyRes.data);
        }
        
        const statusRes = await API.statistics.getByStatus();
        if (statusRes.success) {
            this.renderStatusChart(statusRes.data);
        }
        
        const categoryRes = await API.statistics.getByCategory();
        if (categoryRes.success) {
            this.renderCategoryChart(categoryRes.data);
        }
        
        const hotRes = await API.statistics.getHotServices(10);
        if (hotRes.success) {
            this.renderHotServices(hotRes.data);
        }
    },
    
    renderDailyChart(data) {
        const ctx = document.getElementById('daily-chart');
        if (!ctx) return;
        
        if (this.charts.daily) {
            this.charts.daily.destroy();
        }
        
        this.charts.daily = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.map(d => d.date),
                datasets: [{
                    label: '办件数量',
                    data: data.map(d => d.count),
                    borderColor: '#1a73e8',
                    backgroundColor: 'rgba(26, 115, 232, 0.1)',
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    },
    
    renderStatusChart(data) {
        const ctx = document.getElementById('status-chart');
        if (!ctx) return;
        
        if (this.charts.status) {
            this.charts.status.destroy();
        }
        
        const statusLabels = {
            pending: '待审核',
            processing: '处理中',
            success: '已完成',
            rejected: '已驳回',
            cancelled: '已取消'
        };
        
        const colors = {
            pending: '#fbbc04',
            processing: '#1a73e8',
            success: '#34a853',
            rejected: '#ea4335',
            cancelled: '#80868b'
        };
        
        this.charts.status = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(d => statusLabels[d.status] || d.status),
                datasets: [{
                    data: data.map(d => d.count),
                    backgroundColor: data.map(d => colors[d.status] || '#dadce0')
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    },
    
    renderCategoryChart(data) {
        const ctx = document.getElementById('category-chart');
        if (!ctx) return;
        
        if (this.charts.category) {
            this.charts.category.destroy();
        }
        
        this.charts.category = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.map(d => d.category_name || '其他'),
                datasets: [{
                    label: '办件数量',
                    data: data.map(d => d.count),
                    backgroundColor: '#1a73e8'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false }
                }
            }
        });
    },
    
    renderHotServices(data) {
        const container = document.getElementById('hot-services-list');
        if (!container) return;
        
        if (data.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">暂无数据</p>';
            return;
        }
        
        container.innerHTML = data.map((item, index) => `
            <div style="display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border-color);">
                <span style="width: 24px; height: 24px; border-radius: 50%; background: ${index < 3 ? 'var(--primary-color)' : 'var(--border-color)'}; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; margin-right: 12px;">${index + 1}</span>
                <div style="flex: 1;">
                    <div style="font-weight: 500;">${item.name}</div>
                </div>
                <div style="color: var(--text-secondary);">${item.count} 件</div>
            </div>
        `).join('');
    }
};
