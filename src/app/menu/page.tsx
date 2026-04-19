'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { menuAPI } from '@/lib/api';
import type { Category, MenuItem } from '@/types';
import ProtectedRoute from '@/components/protected-route';

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const router = useRouter();

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await menuAPI.getCategories(
          localStorage.getItem('restaurantId') || ''
        );
        setCategories(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load menu');
      } finally {
        setLoading(false);
      }
    };

    const restaurantId = localStorage.getItem('restaurantId');
    if (!restaurantId) {
      router.push('/login');
    } else {
      fetchMenu();
    }
  }, [router]);

  if (loading) return <div className="ml-64 p-8">Loading...</div>;
  if (error) return <div className="ml-64 p-8 text-red-500">{error}</div>;

  return (
    <ProtectedRoute>
      <div className="ml-64 p-8">
        <h1 className="text-3xl font-bold mb-6">Menu Management</h1>

        <div className="mb-6">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.flatMap(category =>
            category.menuItems.filter(item =>
              !selectedCategory || item.category.id === selectedCategory
            ).map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold mb-2">{item.name}</h3>
                <p className="text-gray-600 mb-4">{item.description}</p>
                <p className="text-2xl font-bold text-blue-600 mb-4">₦{item.price}</p>
                <div className="flex items-center space-x-4">
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full">
                    {item.available ? 'Available' : 'Unavailable'}
                  </span>
                  <span className="text-sm text-gray-500">
                    Display Order: {item.displayOrder}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
}