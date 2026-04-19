'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dashboardAPI } from '@/lib/api';
import type { DashboardData } from '@/types';
import ProtectedRoute from '@/components/protected-route';

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await dashboardAPI.getDashboard(localStorage.getItem('restaurantId') || '');
        setDashboardData(response.data);
      } catch (err: any) {
        setError(err.message || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  if (loading) return <div className="ml-64 p-8">Loading...</div>;
  if (error) return <div className="ml-64 p-8 text-red-500">{error}</div>;
  if (!dashboardData) return <div className="ml-64 p-8">No data available</div>;

  return (
    <ProtectedRoute>
      <div className="ml-64 p-8">
        <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Today's Orders</h3>
          <p className="text-3xl font-bold text-blue-600">{dashboardData.todayOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Active Orders</h3>
          <p className="text-3xl font-bold text-green-600">{dashboardData.activeOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Total Revenue</h3>
          <p className="text-3xl font-bold text-yellow-600">₦{dashboardData.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Pending Notifications</h3>
          <p className="text-3xl font-bold text-red-600">--</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">Popular Items</h3>
          <div className="space-y-3">
            {dashboardData.popularItems.map((item, index) => (
              <div key={index} className="flex justify-between items-center">
                <span className="text-gray-600">{item.name}</span>
                <span className="text-sm text-gray-500">
                  {item.quantity} × ₦{item.revenue}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-600 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {dashboardData.recentOrders.slice(0, 5).map((order) => (
              <div key={order.id} className="border-b pb-3 last:border-b-0">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium">{order.customerName}</p>
                    <p className="text-sm text-gray-600">
                      {order.orderItems.length} items - ₦{order.total}
                    </p>
                  </div>
                  <span className="text-sm px-2 py-1 rounded-full capitalize">
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
