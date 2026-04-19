export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  error?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  restaurantId: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  restaurantId: string;
  role?: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  branchId?: string;
  tableNumber?: number;
  orderType: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
  customerName: string;
  phone?: string;
  address?: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  updatedAt: string;
  orderItems: OrderItem[];
}

export enum OrderStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  PREPARING = 'preparing',
  READY = 'ready',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  image?: string;
  available: boolean;
  displayOrder: number;
  category: {
    id: string;
    name: string;
  };
}

export interface Category {
  id: string;
  name: string;
  displayOrder: number;
  menuItems: MenuItem[];
}

export interface DashboardData {
  todayOrders: number;
  activeOrders: number;
  totalRevenue: number;
  popularItems: {
    name: string;
    quantity: number;
    revenue: number;
  }[];
  recentOrders: Order[];
}

export interface Table {
  id: string;
  tableNumber: number;
  branchId: string;
  qrCodeUrl: string;
  branch?: {
    id: string;
    name: string;
  };
}

export interface Notification {
  id: string;
  orderId: string;
  type: 'NEW_ORDER' | 'ORDER_UPDATE' | 'LOW_STOCK';
  message: string;
  read: boolean;
  createdAt: string;
  order: Order;
}

export interface ErrorResponse {
  error: string;
  message?: string;
  statusCode?: number;
}

export type ApiResponseError = ErrorResponse | string;