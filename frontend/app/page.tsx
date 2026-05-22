'use client';

import { useProdutos } from '@/hooks/useProdutos';
import { ProdutoCard } from '@/components/ProdutoCard';
import { ShoppingBag, Zap, Shield, Truck } from 'lucide-react';

function ProdutoCardSkeleton() {
  return (
    <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden animate-pulse">
      <div className="h-56 bg-gray-800" />
      <div className="p-5 space-y-3">
        <div className="h-5 bg-gray-800 rounded-lg w-3/4" />
        <div className="h-4 bg-gray-800 rounded-lg w-full" />
        <div className="h-4 bg-gray-800 rounded-lg w-2/3" />
        <div className="flex justify-between items-center mt-4">
          <div className="h-7 bg-gray-800 rounded-lg w-24" />
          <div className="h-10 bg-gray-800 rounded-xl w-28" />
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  {
    icon: Zap,
    title: 'Entrega Rápida',
    desc: 'Receba em até 24h',
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10 border-yellow-500/20',
  },
  {
    icon: Shield,
    title: 'Compra Segura',
    desc: 'Dados protegidos',
    color: 'text-green-400',
    bg: 'bg-green-500/10 border-green-500/20',
  },
  {
    icon: Truck,
    title: 'Frete Grátis',
    desc: 'Em todas as compras',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10 border-blue-500/20',
  },
];

export default function HomePage() {
  const { data: produtos, isLoading, isError, refetch } = useProdutos();

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 px-4 sm:px-6 lg:px-8">
        {/* Background gradient orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-violet-300 text-sm font-medium">
              Novos produtos toda semana
            </span>
          </div>

          <h1 className="text-5xl sm:text-6xl font-black text-white tracking-tight leading-tight mb-6">
            Tecnologia de{' '}
            <span className="bg-gradient-to-r from-violet-400 to-purple-400 bg-clip-text text-transparent">
              Ponta
            </span>
            {' '}ao seu alcance
          </h1>

          <p className="text-gray-400 text-xl leading-relaxed mb-8 max-w-2xl mx-auto">
            Descubra os melhores produtos de tecnologia com os melhores preços do mercado.
            Entrega rápida e compra 100% segura.
          </p>

          {/* Feature badges */}
          <div className="flex flex-wrap justify-center gap-3">
            {FEATURES.map(({ icon: Icon, title, desc, color, bg }) => (
              <div
                key={title}
                className={`flex items-center gap-2.5 ${bg} border rounded-xl px-4 py-2.5`}
              >
                <Icon size={18} className={color} />
                <div className="text-left">
                  <p className="text-white text-xs font-semibold leading-none">{title}</p>
                  <p className="text-gray-500 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Section header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 bg-gradient-to-b from-violet-500 to-purple-600 rounded-full" />
            <div>
              <h2 className="text-2xl font-bold text-white">Produtos em Destaque</h2>
              {produtos && (
                <p className="text-gray-500 text-sm mt-0.5">
                  {produtos.length} produtos disponíveis
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 text-gray-500">
            <ShoppingBag size={16} />
            <span className="text-sm hidden sm:inline">Adicione ao carrinho</span>
          </div>
        </div>

        {/* Grid */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProdutoCardSkeleton key={i} />
            ))}
          </div>
        )}

        {isError && (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center">
              <span className="text-2xl">⚠️</span>
            </div>
            <div>
              <p className="text-white font-semibold">Erro ao carregar produtos</p>
              <p className="text-gray-500 text-sm mt-1">
                Verifique se o backend está rodando em localhost:3001
              </p>
            </div>
            <button
              onClick={() => refetch()}
              className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-6 py-2.5 rounded-xl transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {produtos && produtos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {produtos.map((produto) => (
              <ProdutoCard key={produto.id} produto={produto} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
