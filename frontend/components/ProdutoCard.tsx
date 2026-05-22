'use client';

import Image from 'next/image';
import { memo, useCallback, useState } from 'react';
import { ShoppingCart, Package, Calendar } from 'lucide-react';
import { Produto } from '@/types';
import { useAdicionarAoCarrinho } from '@/hooks/useCarrinho';
import { BookingModal } from './BookingModal';

// formatPreco fora do componente — instância única, nunca recriada
const formatPreco = (preco: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(preco);

// Tamanhos corretos para o grid responsivo de 1-2-3-4 colunas (com gap de 24px)
const IMAGE_SIZES =
  '(max-width: 640px) 100vw, (max-width: 1024px) calc(50vw - 28px), (max-width: 1280px) calc(33vw - 28px), calc(25vw - 28px)';

interface ProdutoCardProps {
  produto: Produto;
}

// memo: impede re-render se a referência do `produto` não mudou.
// Como a lista vem do TanStack Query com staleTime de 5 min, isso elimina
// re-renders de todos os cards quando apenas um item do carrinho muda.
export const ProdutoCard = memo(function ProdutoCard({ produto }: ProdutoCardProps) {
  const { mutate: adicionarAoCarrinho, isPending } = useAdicionarAoCarrinho();
  const [imageError, setImageError] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);

  const isServico = produto.exigeAgendamento;

  const handleClick = useCallback(() => {
    if (isServico) {
      setShowBookingModal(true);
    } else {
      adicionarAoCarrinho({ produtoId: produto.id, quantidade: 1 });
    }
  }, [isServico, adicionarAoCarrinho, produto.id]);

  const handleBookingConfirm = useCallback(
    (agendamentoEm: string) => {
      setShowBookingModal(false);
      adicionarAoCarrinho({ produtoId: produto.id, quantidade: 1, agendamentoEm });
    },
    [adicionarAoCarrinho, produto.id],
  );

  const handleImageError = useCallback(() => setImageError(true), []);
  const handleCloseModal = useCallback(() => setShowBookingModal(false), []);

  return (
    <>
      <div className="group relative bg-gray-900/60 backdrop-blur-sm border border-gray-800 rounded-2xl overflow-hidden hover:border-violet-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-violet-500/10 hover:-translate-y-1 flex flex-col">
        {/* Image */}
        <div className="relative h-56 overflow-hidden bg-gray-800 flex-shrink-0">
          {!imageError ? (
            <Image
              src={produto.imagemUrl}
              alt={produto.nome}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              onError={handleImageError}
              sizes={IMAGE_SIZES}
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-600">
              <Package size={48} />
            </div>
          )}

          {/* Category badge */}
          {produto.categoria && (
            <span
              className={`absolute top-3 left-3 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full ${
                isServico ? 'bg-emerald-600/90' : 'bg-violet-600/90'
              }`}
            >
              {produto.categoria}
            </span>
          )}

          {/* Booking badge */}
          {isServico && (
            <span className="absolute top-3 right-3 bg-amber-500/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Calendar size={10} />
              Agendamento
            </span>
          )}

          {/* Stock badges (non-service only) */}
          {!isServico && produto.estoque <= 5 && produto.estoque > 0 && (
            <span className="absolute top-3 right-3 bg-amber-500/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              Últimas unidades!
            </span>
          )}
          {!isServico && produto.estoque === 0 && (
            <span className="absolute top-3 right-3 bg-red-500/90 backdrop-blur-sm text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              Esgotado
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-bold text-white text-lg leading-tight mb-2 line-clamp-2 group-hover:text-violet-300 transition-colors">
            {produto.nome}
          </h3>

          <p className="text-gray-400 text-sm leading-relaxed line-clamp-3 mb-4 flex-1">
            {produto.descricao}
          </p>

          {/* Price + Button — stacked, flush to card bottom */}
          <div className="space-y-3 mt-auto">
            <div>
              <p className="text-2xl font-extrabold text-violet-400 truncate">
                {formatPreco(produto.preco)}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {isServico
                  ? 'por sessão'
                  : produto.estoque > 0
                  ? `${produto.estoque} em estoque`
                  : 'Indisponível'}
              </p>
            </div>

            <button
              id={`btn-adicionar-${produto.id}`}
              onClick={handleClick}
              disabled={isPending || (!isServico && produto.estoque === 0)}
              className={`w-full flex items-center justify-center gap-2 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 active:scale-95 ${
                isServico
                  ? 'bg-emerald-600 hover:bg-emerald-500'
                  : 'bg-violet-600 hover:bg-violet-500'
              }`}
            >
              {isPending ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isServico ? (
                <Calendar size={16} />
              ) : (
                <ShoppingCart size={16} />
              )}
              {isPending ? 'Adicionando...' : isServico ? 'Agendar' : 'Adicionar'}
            </button>
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {showBookingModal && (
        <BookingModal
          produto={produto}
          onConfirm={handleBookingConfirm}
          onClose={handleCloseModal}
        />
      )}
    </>
  );
});
