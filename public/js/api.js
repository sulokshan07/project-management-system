// Base API configuration
const API_URL = 'http://localhost:5000/api';

// Interceptor for fetch to add auth token
const apiFetch = async (endpoint, options = {}) => {
    const token = localStorage.getItem('token');
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };
    
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers
        });

        const data = await response.json().catch(() => ({}));
        
        if (!response.ok) {
            // Handle token expiration globally
            if (response.status === 401 || response.status === 403) {
                if (window.location.pathname !== '/index.html' && window.location.pathname !== '/') {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.href = '/index.html';
                }
            }
            throw new Error(data.error || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
};

window.api = {
    // Auth endpoints
    login: (credentials) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getMe: () => apiFetch('/auth/me'),
    getUsers: () => apiFetch('/auth/users'),

    // Dashboard
    getDashboardStats: () => apiFetch('/dashboard'),
    
    // Project endpoints
    getProjects: () => apiFetch('/projects'),
    getProjectById: (id) => apiFetch(`/projects/${id}`),
    createProject: (data) => apiFetch('/projects', { method: 'POST', body: JSON.stringify(data) }),
    updateProject: (id, data) => apiFetch(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteProject: (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' }),
    addProjectMember: (id, data) => apiFetch(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify(data) }),
    
    // Task endpoints
    getTasks: (projectId) => apiFetch(`/tasks?project_id=${projectId}`),
    createTask: (data) => apiFetch('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    updateTask: (id, data) => apiFetch(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteTask: (id) => apiFetch(`/tasks/${id}`, { method: 'DELETE' })
};
