
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { orderAPI } from '@/lib/api';
import { Order, OrderStatus } from '@/types';
import ProtectedRoute from '@/components/protected-route';

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus>(OrderStatus.PENDING);
  const router = useRouter();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await orderAPI.getOrders(
          localStorage.getItem('restaurantId') || '',
          statusFilter
        );
        setOrders(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    const restaurantId = localStorage.getItem('restaurantId');
    if (!restaurantId) {
      router.push('/login');
    } else {
      fetchOrders();
    }
  }, [statusFilter, router]);

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await orderAPI.updateOrderStatus(orderId, newStatus);
      setOrders(orders.map(order =>
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update order status');
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;

  return (
    <ProtectedRoute>
      <div className="p-8">
        <h1 className="text-3xl font-bold mb-6">Orders</h1>

      <div className="mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order.id} className="bg-white p-6 rounded-lg shadow-md">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="font-medium text-lg">{order.customerName}</p>
                <p className="text-sm text-gray-600">
                  {order.orderItems.length} items - ₦{order.total}
                </p>
              </div>
              <span className="text-sm px-2 py-1 rounded-full capitalize">
                {order.status}
              </span>
            </div>

            <div className="space-y-2">
              {order.orderItems.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">
                    {item.quantity} × ₦{item.price}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2">
              {order.status === OrderStatus.PENDING && (
                <button
                  onClick={() => updateOrderStatus(order.id, OrderStatus.ACCEPTED)}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                >
                  Accept
                </button>
              )}
              {order.status === OrderStatus.ACCEPTED && (
                <button
                  onClick={() => updateOrderStatus(order.id, OrderStatus.PREPARING)}
                  className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                >
                  Preparing
                </button>
              )}
              {order.status === OrderStatus.PREPARING && (
                <button
                  onClick={() => updateOrderStatus(order.id, OrderStatus.READY)}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Ready
                </button>
              )}
              {order.status === OrderStatus.READY && (
                <button
                  onClick={() => updateOrderStatus(order.id, OrderStatus.COMPLETED)}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors"
                >
                  Complete
                </button>
              )}
            </div>
          </div>
        ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}
