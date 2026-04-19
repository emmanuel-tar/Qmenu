import './globals.css'
import Navigation from '@/components/navigation'
import { AuthProvider } from '@/contexts/auth'
import { CartProvider } from '@/contexts/cart'

export const metadata = {
  title: 'QMenu - QR Restaurant Ordering System',
  description: 'Digital restaurant ordering platform with QR code scanning',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <AuthProvider>
          <CartProvider>
            <Navigation />
            <div className="ml-64">
              {children}
            </div>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
