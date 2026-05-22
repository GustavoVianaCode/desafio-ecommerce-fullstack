'use client';

import { X, ShoppingCart, ArrowRight, Trash2 } from 'lucide-react';
import Link from 'next/link';
import {
  useCarrinhoStore,
  useCarrinhoIsOpen,
  useCarrinhoItens,
  useTotalItens,
  useTotalPreco,
} from '@/store/carrinhoStore';
import { ItemCarrinhoComponent } from './ItemCarrinho';
import { useEffect, useRef } from 'react';

// ─── formatador estável (fora do componente — não recriado a cada render) ─────
const formatPreco = (preco: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(preco);

export function CarrinhoDrawer() {
  // Subscriptions granulares — cada selector só re-renderiza quando seu slice muda
  const isOpen = useCarrinhoIsOpen();
  const itens = useCarrinhoItens();
  const count = useTotalItens();
  const total = useTotalPreco();
  const fecharCarrinho = useCarrinhoStore((s) => s.fecharCarrinho);
  const limparCarrinho = useCarrinhoStore((s) => s.limparCarrinho);

  const drawerRef = useRef<HTMLDivElement>(null);

  // Close on ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') fecharCarrinho();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, fecharCarrinho]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={fecharCarrinho}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        id="carrinho-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de compras"
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-gray-900 border-l border-gray-800 shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <ShoppingCart className="text-violet-400" size={22} />
            <h2 className="text-white font-bold text-lg">Meu Carrinho</h2>
            {count > 0 && (
              <span className="bg-violet-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {count}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {itens.length > 0 && (
              <button
                id="btn-limpar-carrinho"
                onClick={limparCarrinho}
                className="text-gray-500 hover:text-red-400 text-xs flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10"
              >
                <Trash2 size={12} />
                Limpar
              </button>
            )}
            <button
              id="btn-fechar-carrinho"
              onClick={fecharCarrinho}
              className="p-2 rounded-xl text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {itens.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-gray-800 flex items-center justify-center">
                <ShoppingCart size={36} className="text-gray-600" />
              </div>
              <div>
                <p className="text-white font-semibold text-lg">Carrinho vazio</p>
                <p className="text-gray-500 text-sm mt-1">
                  Adicione produtos para continuar
                </p>
              </div>
              <button
                onClick={fecharCarrinho}
                className="text-violet-400 hover:text-violet-300 text-sm font-medium transition-colors"
              >
                Continuar comprando
              </button>
            </div>
          ) : (
            itens.map((item) => (
              <ItemCarrinhoComponent key={item.id} item={item} />
            ))
          )}
        </div>

        {/* Footer */}
        {itens.length > 0 && (
          <div className="p-5 border-t border-gray-800 space-y-4">
            {/* Total */}
            <div className="flex items-center justify-between">
              <span className="text-gray-400 font-medium">Total da compra</span>
              <span className="text-2xl font-extrabold text-white">
                {formatPreco(total)}
              </span>
            </div>

            {/* Checkout button */}
            <Link
              id="btn-finalizar-compra-link"
              href="/finalizar"
              onClick={fecharCarrinho}
              className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl transition-all duration-200 active:scale-95"
            >
              Finalizar Compra
              <ArrowRight size={18} />
            </Link>

            <button
              onClick={fecharCarrinho}
              className="w-full text-gray-500 hover:text-gray-300 text-sm py-2 transition-colors"
            >
              Continuar comprando
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
