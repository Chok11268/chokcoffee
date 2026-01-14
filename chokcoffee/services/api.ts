import { Platform } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const getBaseUrl = () => {
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
            return `http://${window.location.hostname}:5000`;
        }
        return 'http://localhost:5000';
    }
    return 'http://192.168.1.50:5000';
};

export const API_URL = `${getBaseUrl()}/api`;

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests
api.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data: { username: string; email: string; password: string }) =>
        api.post('/auth/register', data),

    login: (data: { email: string; password: string }) =>
        api.post('/auth/login', data),

    getProfile: () => api.get('/auth/profile'),

    updateProfile: (formData: FormData) =>
        api.put('/auth/profile', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
};

// Menu API
export const menuAPI = {
    getAll: (params?: { category?: string; available?: boolean }) =>
        api.get('/menu', { params }),

    getById: (id: string) => api.get(`/menu/${id}`),

    create: (formData: FormData) =>
        api.post('/menu', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    update: (id: string, formData: FormData) =>
        api.put(`/menu/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),

    delete: (id: string) => api.delete(`/menu/${id}`),
};

// Order API
export const orderAPI = {
    create: (data: { items: any[]; note?: string }) =>
        api.post('/orders', data),

    getMyOrders: () => api.get('/orders'),

    getAllOrders: (params?: { status?: string }) =>
        api.get('/orders/all', { params }),

    getById: (id: string) => api.get(`/orders/${id}`),

    updateStatus: (id: string, status: string) =>
        api.put(`/orders/${id}/status`, { status }),

    cancel: (id: string) => api.delete(`/orders/${id}`),
};

export default api;
