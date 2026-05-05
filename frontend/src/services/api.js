import axios from 'axios';
import { API_BASE_URL } from '../config/apiBase';

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Auth APIs
export const authAPI = {
    signup: (data) => api.post('/auth/signup', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
};

// Project APIs
export const projectAPI = {
    getProjects: () => api.get('/projects'),
    getProjectById: (id) => api.get(`/projects/${id}`),
    createProject: (data) => api.post('/projects', data),
    addMember: (projectId, data) => api.post(`/projects/${projectId}/members`, data),
    removeMember: (projectId, memberId) => api.delete(`/projects/${projectId}/members/${memberId}`),
};

// Task APIs
export const taskAPI = {
    getTasks: (projectId) => api.get(`/tasks?projectId=${projectId}`),
    getUserTasks: () => api.get('/tasks/user/assigned'),
    createTask: (data) => api.post('/tasks', data),
    updateTask: (id, data) => api.put(`/tasks/${id}`, data),
    deleteTask: (id) => api.delete(`/tasks/${id}`),
};

// Dashboard APIs
export const dashboardAPI = {
    getStats: () => api.get('/dashboard'),
};

export default api;
