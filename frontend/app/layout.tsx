import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { QueryProvider } from '@/lib/query-provider';
import { Navbar } from '@/components/Navbar';
import { CarrinhoDrawer } from '@/components/CarrinhoDrawer';
import { Toaster } from 'sonner';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'EShop — Loja Online Premium',
  description:
    'Compre os melhores produtos de tecnologia com entrega rápida e segura. Eletrônicos, computadores, áudio, wearables e muito mais.',
  keywords: 'loja online, e-commerce, tecnologia, eletrônicos, compras online',
  openGraph: {
    title: 'EShop — Loja Online Premium',
    description: 'Os melhores produtos de tecnologia com preços incríveis.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className={`${inter.className} bg-gray-950 text-white antialiased`} suppressHydrationWarning>
        <QueryProvider>
          <Navbar />
          <CarrinhoDrawer />
          <main>{children}</main>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#1f2937',
                border: '1px solid #374151',
                color: '#f9fafb',
              },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
