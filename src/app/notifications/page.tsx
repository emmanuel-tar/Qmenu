'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { notificationAPI } from '@/lib/api';
import type { Notification } from '@/types';
import ProtectedRoute from '@/components/protected-route';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const [notificationsResponse, unreadResponse] = await Promise.all([
          notificationAPI.getNotifications(
            localStorage.getItem('restaurantId') || ''
          ),
          notificationAPI.getUnreadCount(
            localStorage.getItem('restaurantId') || ''
          ),
        ]);
        setNotifications(notificationsResponse.data);
        setUnreadCount(unreadResponse.data.count);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };

    const restaurantId = localStorage.getItem('restaurantId');
    if (!restaurantId) {
      router.push('/login');
    } else {
      fetchNotifications();
    }
  }, [router]);

  const markAsRead = async (notificationId: string) => {
    try {
      await notificationAPI.markAsRead(notificationId);
      setNotifications(notifications.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      ));
      setUnreadCount(unreadCount - 1);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to mark notification as read');
    }
  };

  if (loading) return <div className="ml-64 p-8">Loading...</div>;
  if (error) return <div className="ml-64 p-8 text-red-500">{error}</div>;

  return (
    <ProtectedRoute>
      <div className="ml-64 p-8">
        <h1 className="text-3xl font-bold mb-6">Notifications</h1>

        {unreadCount > 0 && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-800">
              You have {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
            </p>
          </div>
        )}

        <div className="space-y-4">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`bg-white p-6 rounded-lg shadow-md border-l-4 ${
                notification.read ? 'border-gray-200' : 'border-blue-500'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-medium text-lg">
                    {notification.order.customerName}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
                {!notification.read && (
                  <button
                    onClick={() => markAsRead(notification.id)}
                    className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                  >
                    Mark as Read
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <p className="text-gray-600">
                  {notification.order.orderItems.length} items - ₦{notification.order.total}
                </p>
                <p className="text-sm text-gray-500">
                  {notification.message}
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                <span className="px-2 py-1 rounded-full capitalize">
                  {notification.type.toLowerCase()}
                </span>
                <span className="px-2 py-1 rounded-full">
                  {notification.order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}