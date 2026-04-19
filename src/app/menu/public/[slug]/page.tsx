'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { menuAPI } from '@/lib/api';
import { Category, MenuItem } from '@/types';
import { useCart } from '@/contexts/cart';

export default function PublicMenuPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const cart = useCart();
  const { addToCart } = cart;

  useEffect(() => {
    const fetchPublicMenu = async () => {
      try {
        const response = await menuAPI.getPublicMenu(slug);
        setCategories(response.data.categories || []);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load menu');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPublicMenu();
    }
  }, [slug]);

  if (loading) return <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center">Loading menu...</div>;
  if (error) return <div className="min-h-screen bg-gray-50 p-4 flex items-center justify-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto p-4">
          <Link href={`/menu/public/${slug}`} className="text-2xl font-bold text-gray-900">
            🍽️ QMenu
          </Link>
      <Link href={`/menu/public/${slug}/cart`} className="ml-auto bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700">
            Cart ({cart.itemCount}) - ₦{cart.total.toFixed(2)}
          </Link>
        </div>
      </div>

      {/* Categories & Items */}
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <h1 className="text-3xl font-bold text-gray-900 text-center">Menu</h1>
        <p className="text-center text-gray-600">Scan QR to order. Fast & easy!</p>

        {categories.map((category) => (
          <div key={category.id} className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6">{category.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.menuItems.map((item: MenuItem) => (
                <div key={item.id} className="group bg-gray-50 rounded-xl p-4 hover:shadow-xl transition-all border">
                  {item.image && (
                    <img src={item.image} alt={item.name} className="w-full h-48 object-cover rounded-lg mb-4 group-hover:scale-105 transition-transform" />
                  )}
                  <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                  {item.description && <p className="text-gray-600 mb-4 text-sm">{item.description}</p>}
                  <div className="flex justify-between items-center">
                    <span className="text-2xl font-bold text-green-600">₦{item.price}</span>
                    <button
                      onClick={() => addToCart({ id: item.id, name: item.name, price: Number(item.price), image: item.image })}
                      className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer CTA */}
      <div className="bg-white border-t mt-12">
        <div className="max-w-4xl mx-auto p-6 text-center">
          <Link href={`/menu/public/${slug}/cart`} className="bg-blue-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-blue-700">
            View Cart & Order ({cart.itemCount} items)
          </Link>
        </div>
      </div>
    </div>
  );
}

