const Store = {
    user: null,
    token: null,
    currentPage: 'home',
    pageHistory: [],
    
    init() {
        this.token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                this.user = JSON.parse(userStr);
            } catch (e) {
                this.user = null;
            }
        }
    },
    
    setUser(user) {
        this.user = user;
        localStorage.setItem('user', JSON.stringify(user));
    },
    
    setToken(token) {
        this.token = token;
        localStorage.setItem('token', token);
    },
    
    clearUser() {
        this.user = null;
        this.token = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    
    isLoggedIn() {
        return !!this.token && !!this.user;
    },
    
    isAdmin() {
        return this.user && this.user.role === 'admin';
    }
};
