const API_BASE_URL = 'http://localhost:4001';

class ApiService {
    constructor() {
        this.baseURL = API_BASE_URL;
    }

    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;

        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                ...this.getAuthHeaders(),
                ...options.headers,
            },
        };

        const config = {
            ...defaultOptions,
            ...options,
        };

        try {
            const response = await fetch(url, config);

            if (response.status === 401) {
                // Unauthorized - clear token and redirect to login
                localStorage.removeItem('token');
                window.location.href = '/login';
                throw new Error('Unauthorized access');
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Category endpoints
    async getCategories() {
        return this.request('/permissions/categories');
    }

    async updateCategory(id, categoryData) {
        return this.request(`/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify(categoryData),
        });
    }

    async deleteCategory(id) {
        return this.request(`/categories/${id}`, {
            method: 'DELETE',
        });
    }

    // Group endpoints
    async createGroup(groupData) {
        return this.request('/groups', {
            method: 'POST',
            body: JSON.stringify(groupData),
        });
    }

    async getGroups() {
        return this.request('/groups');
    }

    async getGroupsByCategory(categoryCode) {
        return this.request(`/groups?categoryCode=${categoryCode}`);
    }

    async updateGroup(id, groupData) {
        return this.request(`/groups/${id}`, {
            method: 'PUT',
            body: JSON.stringify(groupData),
        });
    }

    async deleteGroup(id) {
        return this.request(`/groups/${id}`, {
            method: 'DELETE',
        });
    }

    // Permission endpoints
    async createPermission(permissionData) {
        return this.request('/permissions', {
            method: 'POST',
            body: JSON.stringify(permissionData),
        });
    }

    async getPermissions() {
        return this.request('/permissions');
    }

    async getPermissionsByGroup(groupCode) {
        return this.request(`/permissions?groupCode=${groupCode}`);
    }

    async updatePermission(id, permissionData) {
        return this.request(`/permissions/${id}`, {
            method: 'PUT',
            body: JSON.stringify(permissionData),
        });
    }

    async deletePermission(id) {
        return this.request(`/permissions/${id}`, {
            method: 'DELETE',
        });
    }

    // Auth endpoints
    async login(credentials) {
        return this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
    }

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
    }

    async logout() {
        return this.request('/auth/logout', {
            method: 'POST',
        });
    }

    // Health check
    async healthCheck() {
        return this.request('/health');
    }
}

export default new ApiService();
