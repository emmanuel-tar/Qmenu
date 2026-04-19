'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import { useCart } from '@/contexts/cart';

export default function CustomerCartPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { cart, total, updateQuantity, removeFromCart, clearCart } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    try {
      await axios.post('/api/orders', {
        restaurantSlug: slug,
        customerName,
        tableNumber,
        items: cart.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          price: item.price
        })),
        totalAmount: total
      });

      clearCart();
      alert('Order placed successfully!');
      router.push(`/menu/public/${slug}`);
    } catch (error) {
      console.error('Order error:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <Link href={`/menu/public/${slug}`} className="text-blue-600 font-medium">
          ← Back to Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      <header className="mb-8">
        <Link href={`/menu/public/${slug}`} className="text-blue-600 mb-4 block">
          ← Back to Menu
        </Link>
        <h1 className="text-3xl font-bold">Your Order</h1>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border p-6 mb-8">
        <div className="space-y-4 mb-6">
          {cart.map((item) => (
            <div key={item.id} className="flex justify-between items-center pb-4 border-b last:border-0">
              <div>
                <h3 className="font-bold">{item.name}</h3>
                <p className="text-gray-500 text-sm">₦{item.price.toFixed(2)}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  className="w-8 h-8 rounded-full border flex items-center justify-center"
                >-</button>
                <span className="font-medium">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-8 h-8 rounded-full border flex items-center justify-center"
                >+</button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xl font-bold pt-4 border-t">
          <span>Total</span>
          <span>₦{total.toFixed(2)}</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Your Name</label>
          <input
            type="text"
            required
            className="w-full border p-3 rounded-xl"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Enter your name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Table Number</label>
          <input
            type="text"
            required
            className="w-full border p-3 rounded-xl"
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            placeholder="e.g. 5"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {isSubmitting ? 'Placing Order...' : `Confirm Order (₦${total.toFixed(2)})`}
        </button>
      </form>
    </div>
  );
}