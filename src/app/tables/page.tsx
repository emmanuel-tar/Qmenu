'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { adminAPI } from '@/lib/api';
import type { Table } from '@/types';
import ProtectedRoute from '@/components/protected-route';

export default function TablesPage() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    tableNumber: '',
    branchId: '',
  });
  const router = useRouter();

  useEffect(() => {
    const fetchTables = async () => {
      try {
        const response = await adminAPI.getTables(
          localStorage.getItem('restaurantId') || ''
        );
        setTables(response.data);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load tables');
      } finally {
        setLoading(false);
      }
    };

    const restaurantId = localStorage.getItem('restaurantId');
    if (!restaurantId) {
      router.push('/login');
    } else {
      fetchTables();
    }
  }, [router]);

  const createTable = async () => {
    try {
      const response = await adminAPI.createTable({
        tableNumber: parseInt(formData.tableNumber),
        branchId: formData.branchId,
        restaurantId: localStorage.getItem('restaurantId') || '',
      });
      setTables([...tables, response.data]);
      setShowCreateForm(false);
      setFormData({ tableNumber: '', branchId: '' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create table');
    }
  };

  if (loading) return <div className="ml-64 p-8">Loading...</div>;
  if (error) return <div className="ml-64 p-8 text-red-500">{error}</div>;

  return (
    <ProtectedRoute>
      <div className="ml-64 p-8">
        <h1 className="text-3xl font-bold mb-6">Table Management</h1>

        <div className="mb-6">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            {showCreateForm ? 'Cancel' : 'Add New Table'}
          </button>
        </div>

        {showCreateForm && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold mb-4">Create New Table</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Table Number
                </label>
                <input
                  type="number"
                  value={formData.tableNumber}
                  onChange={(e) => setFormData({ ...formData, tableNumber: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Branch ID
                </label>
                <input
                  type="text"
                  value={formData.branchId}
                  onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <button
                onClick={createTable}
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
              >
                Create Table
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tables.map((table) => (
            <div key={table.id} className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="text-lg font-semibold mb-2">Table {table.tableNumber}</h3>
              <p className="text-gray-600 mb-4">Branch: {table.branch?.name || table.branchId}</p>
              <div className="flex items-center space-x-4">
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                  QR Code Available
                </span>
                <a
                  href={table.qrCodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-800"
                >
                  View QR Code
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ProtectedRoute>
  );
}