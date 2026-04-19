import { CartProvider } from '@/contexts/cart'
import './globals.css'

export const metadata = {
  title: 'QMenu Customer',
  description: 'Restaurant menu ordering',
}

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <CartProvider>
          {children}
        </CartProvider>
      </body>
    </html>
  )
}

