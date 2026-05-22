import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import { ItemCarrinhoLocal } from '@/types';

interface CarrinhoStore {
  sessionId: string;
  itens: ItemCarrinhoLocal[];
  isOpen: boolean;
  // Actions
  setItens: (itens: ItemCarrinhoLocal[]) => void;
  abrirCarrinho: () => void;
  fecharCarrinho: () => void;
  toggleCarrinho: () => void;
  limparCarrinho: () => void;
}

export const useCarrinhoStore = create<CarrinhoStore>()(
  persist(
    (set) => ({
      sessionId: uuidv4(),
      itens: [],
      isOpen: false,

      setItens: (itens) => set({ itens }),

      abrirCarrinho: () => set({ isOpen: true }),
      fecharCarrinho: () => set({ isOpen: false }),
      toggleCarrinho: () => set((state) => ({ isOpen: !state.isOpen })),

      limparCarrinho: () => set({ itens: [] }),
    }),
    {
      name: 'ecommerce-carrinho',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        sessionId: state.sessionId,
        itens: state.itens,
      }),
    },
  ),
);

// ─── Seletores granulares — evitam re-renderizações desnecessárias ────────────
// Cada componente subscreve apenas o slice que precisa.

/** Retorna o número total de itens no carrinho (soma das quantidades). */
export const useTotalItens = () =>
  useCarrinhoStore((s) => s.itens.reduce((acc, item) => acc + item.quantidade, 0));

/** Retorna o preço total do carrinho. */
export const useTotalPreco = () =>
  useCarrinhoStore((s) =>
    s.itens.reduce((acc, item) => acc + item.produto.preco * item.quantidade, 0),
  );

/** Retorna apenas o estado de abertura do drawer. */
export const useCarrinhoIsOpen = () => useCarrinhoStore((s) => s.isOpen);

/** Retorna apenas os itens do carrinho. */
export const useCarrinhoItens = () => useCarrinhoStore((s) => s.itens);
