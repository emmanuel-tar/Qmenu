import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (userData: any) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (profileData: any) => api.put('/auth/profile', profileData),
};

export const menuAPI = {
  getCategories: (restaurantId: string) => api.get('/menu/categories', { params: { restaurantId } }),
  getMenuItems: (restaurantId: string, categoryId?: string) => 
    api.get('/menu', { params: { restaurantId, categoryId } }),
  getPublicMenu: (slug: string) => api.get('/menu/public', { params: { slug } }),
};

export const orderAPI = {
  createOrder: (orderData: any) => api.post('/orders', orderData),
  getOrders: (restaurantId: string, status?: string, limit?: number, offset?: number) => 
    api.get('/orders', { params: { restaurantId, status, limit, offset } }),
  getOrder: (id: string) => api.get(`/orders/${id}`),
  updateOrderStatus: (id: string, status: string) => api.patch(`/orders/${id}/status`, { status }),
};

export const adminAPI = {
  getDashboard: (restaurantId: string) => api.get('/admin/dashboard', { params: { restaurantId } }),
  getUsers: (restaurantId: string) => api.get('/admin/users', { params: { restaurantId } }),
  createUser: (userData: any) => api.post('/admin/users', userData),
  updateUserRole: (id: string, role: string) => api.patch(`/admin/users/${id}/role`, { role }),
  deleteuser: (id: string) => api.delete(`/admin/users/${id}`),
  getTables: (restaurantId: string, branchId?: string) => 
    api.get('/admin/tables', { params: { restaurantId, branchId } }),
  createTable: (tableData: any) => api.post('/admin/tables', tableData),
  updateTable: (id: string, tableData: any) => api.put(`/admin/tables/${id}`, tableData),
  deleteTable: (id: string) => api.delete(`/admin/tables/${id}`),
  updateUser: (userData: any) => api.put(`/admin/users/${userData.id}`, userData),
};

export const notificationAPI = {
  getNotifications: (restaurantId: string, limit?: number, offset?: number) => 
    api.get('/notifications', { params: { restaurantId, limit, offset } }),
  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
  getUnreadCount: (restaurantId: string) => api.get('/notifications/unread/count', { params: { restaurantId } }),
};

export const dashboardAPI = {
  getDashboard: (restaurantId: string) => api.get('/admin/dashboard', { params: { restaurantId } }),
};

export default api;
