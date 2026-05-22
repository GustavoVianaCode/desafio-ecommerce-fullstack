'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCarrinhoStore, useTotalItens } from '@/store/carrinhoStore';

export function Navbar() {
  const toggleCarrinho = useCarrinhoStore((s) => s.toggleCarrinho);
  const count = useTotalItens();

  return (
    <header className="sticky top-0 z-30 bg-gray-950/80 backdrop-blur-xl border-b border-gray-800">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <span className="text-white font-black text-sm">E</span>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">
            E<span className="text-violet-400">Shop</span>
          </span>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-gray-400 hover:text-white text-sm font-medium transition-colors"
          >
            Produtos
          </Link>

          {/* Cart button */}
          <button
            id="btn-abrir-carrinho"
            onClick={toggleCarrinho}
            className="relative p-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white transition-all duration-200 active:scale-95"
            aria-label="Abrir carrinho"
          >
            <ShoppingCart size={20} />
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-violet-600 text-white text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-violet-500/50 animate-bounce-once">
                {count > 99 ? '99+' : count}
              </span>
            )}
          </button>
        </div>
      </nav>
    </header>
  );
}
