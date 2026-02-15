const API = {
    baseUrl: '/api',
    
    async request(endpoint, options = {}) {
        const token = localStorage.getItem('token');
        
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        
        try {
            const response = await fetch(`${this.baseUrl}${endpoint}`, {
                ...options,
                headers
            });
            
            const data = await response.json();
            
            if (response.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.reload();
                return;
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, message: '网络错误，请稍后重试' };
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },
    
    put(endpoint, data) {
        return this.request(endpoint, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    },
    
    async uploadFile(file) {
        const token = localStorage.getItem('token');
        const formData = new FormData();
        formData.append('file', file);
        
        try {
            const response = await fetch(`${this.baseUrl}/upload`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });
            
            return await response.json();
        } catch (error) {
            console.error('Upload Error:', error);
            return { success: false, message: '上传失败' };
        }
    },
    
    auth: {
        login: (data) => API.post('/auth/login', data),
        register: (data) => API.post('/auth/register', data),
        getProfile: () => API.get('/auth/me'),
        updatePassword: (data) => API.put('/auth/password', data)
    },
    
    services: {
        getAll: (params) => API.get(`/services?${new URLSearchParams(params)}`),
        getHot: () => API.get('/services/hot'),
        getById: (id) => API.get(`/services/${id}`),
        getCategories: () => API.get('/services/categories')
    },
    
    applications: {
        getAll: (params) => API.get(`/applications?${new URLSearchParams(params)}`),
        getById: (id) => API.get(`/applications/${id}`),
        create: (data) => API.post('/applications', data),
        cancel: (id) => API.put(`/applications/${id}/cancel`),
        admin: {
            getAll: (params) => API.get(`/applications/admin/all?${new URLSearchParams(params)}`),
            update: (id, data) => API.put(`/applications/admin/${id}`, data)
        }
    },
    
    appointments: {
        getAll: (params) => API.get(`/appointments?${new URLSearchParams(params)}`),
        create: (data) => API.post('/appointments', data),
        cancel: (id) => API.put(`/appointments/${id}/cancel`),
        getSlots: (serviceId, date) => API.get(`/appointments/available-slots?serviceId=${serviceId}&date=${date}`),
        admin: {
            getAll: (params) => API.get(`/appointments/admin/all?${new URLSearchParams(params)}`),
            update: (id, data) => API.put(`/appointments/admin/${id}`, data)
        }
    },
    
    messages: {
        getAll: (params) => API.get(`/messages?${new URLSearchParams(params)}`),
        getUnreadCount: () => API.get('/messages/unread-count'),
        markRead: (id) => API.put(`/messages/${id}/read`),
        markAllRead: () => API.put('/messages/read-all'),
        delete: (id) => API.delete(`/messages/${id}`)
    },
    
    users: {
        getProfile: () => API.get('/users/profile'),
        updateProfile: (data) => API.put('/users/profile', data),
        getReviews: () => API.get('/users/reviews'),
        createReview: (data) => API.post('/users/reviews', data),
        getConsultations: () => API.get('/users/consultations'),
        createConsultation: (data) => API.post('/users/consultations', data),
        getCenters: () => API.get('/users/centers'),
        getBanners: () => API.get('/users/banners'),
        getNotices: (params) => API.get(`/users/notices?${new URLSearchParams(params)}`),
        getNoticeById: (id) => API.get(`/users/notices/${id}`)
    },
    
    statistics: {
        getOverview: () => API.get('/statistics/overview'),
        getByCategory: () => API.get('/statistics/applications-by-category'),
        getByStatus: () => API.get('/statistics/applications-by-status'),
        getDaily: (days) => API.get(`/statistics/daily-applications?days=${days}`),
        getHotServices: (limit) => API.get(`/statistics/hot-services?limit=${limit}`),
        getUserGrowth: (days) => API.get(`/statistics/user-growth?days=${days}`)
    }
};
