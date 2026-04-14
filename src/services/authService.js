import api from './api';

const authService = {

    login: async (email, password) => {
        const response = await api.post('/api/auth/login', { email, password });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('role', response.data.role);
        localStorage.setItem('email', response.data.email);
        return response.data;
    },

    logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        localStorage.removeItem('email');
    },

    isAuthenticated: () => {
        return localStorage.getItem('token') !== null;
    },

    getRole: () => {
        return localStorage.getItem('role');
    },

    getEmail: () => {
        return localStorage.getItem('email');
    },
    register: async (name, email, password, phone) => {
        const response = await api.post('/api/auth/register', { name, email, password, phone });
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('role', response.data.role);
        localStorage.setItem('email', response.data.email);
        return response.data;
    },
};

export default authService;