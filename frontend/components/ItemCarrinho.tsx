'use client';

import Image from 'next/image';
import { Minus, Plus, Trash2, Package, Calendar } from 'lucide-react';
import { ItemCarrinhoLocal } from '@/types';
import { useAtualizarItemCarrinho, useRemoverDoCarrinho } from '@/hooks/useCarrinho';
import { useState } from 'react';

interface ItemCarrinhoProps {
  item: ItemCarrinhoLocal;
}

export function ItemCarrinhoComponent({ item }: ItemCarrinhoProps) {
  const { mutate: atualizarItem, isPending: isUpdating } = useAtualizarItemCarrinho();
  const { mutate: removerItem, isPending: isRemoving } = useRemoverDoCarrinho();
  const [imageError, setImageError] = useState(false);

  const formatPreco = (preco: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);

  const handleDecrease = () => {
    if (item.quantidade <= 1) {
      removerItem(item.id);
    } else {
      atualizarItem({ itemId: item.id, quantidade: item.quantidade - 1 });
    }
  };

  const handleIncrease = () => {
    if (item.quantidade >= item.produto.estoque) return;
    atualizarItem({ itemId: item.id, quantidade: item.quantidade + 1 });
  };

  const isLoading = isUpdating || isRemoving;

  return (
    <div className={`flex gap-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 transition-opacity duration-200 ${isLoading ? 'opacity-60' : ''}`}>
      {/* Image */}
      <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-700 flex-shrink-0">
        {!imageError ? (
          <Image
            src={item.produto.imagemUrl}
            alt={item.produto.nome}
            fill
            className="object-cover"
            onError={() => setImageError(true)}
            sizes="80px"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <Package size={24} />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-semibold text-sm leading-tight line-clamp-2 mb-1">
          {item.produto.nome}
        </p>
        <p className="text-violet-400 text-sm font-bold">
          {formatPreco(item.produto.preco)}
        </p>

        {/* Booking date/time badge */}
        {item.agendamentoEm && (
          <div className="flex items-center gap-1.5 mt-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-2 py-1 w-fit">
            <Calendar size={10} className="flex-shrink-0" />
            <span>
              {new Date(item.agendamentoEm).toLocaleString('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        )}

        {/* Quantity controls */}
        <div className="flex items-center gap-2 mt-2">
          <button
            id={`btn-diminuir-${item.id}`}
            onClick={handleDecrease}
            disabled={isLoading}
            className="w-7 h-7 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center transition-colors"
          >
            <Minus size={12} className="text-gray-300" />
          </button>

          <span className="text-white font-bold text-sm w-6 text-center">
            {item.quantidade}
          </span>

          <button
            id={`btn-aumentar-${item.id}`}
            onClick={handleIncrease}
            disabled={isLoading || item.quantidade >= item.produto.estoque}
            className="w-7 h-7 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:opacity-50 flex items-center justify-center transition-colors"
          >
            <Plus size={12} className="text-gray-300" />
          </button>

          <span className="text-gray-500 text-xs ml-1">
            Subtotal: {formatPreco(item.produto.preco * item.quantidade)}
          </span>
        </div>
      </div>

      {/* Remove button */}
      <button
        id={`btn-remover-${item.id}`}
        onClick={() => removerItem(item.id)}
        disabled={isLoading}
        className="self-start p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50"
      >
        {isRemoving ? (
          <span className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin block" />
        ) : (
          <Trash2 size={16} />
        )}
      </button>
    </div>
  );
}
