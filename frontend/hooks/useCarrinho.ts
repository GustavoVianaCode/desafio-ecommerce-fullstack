import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import api from '@/lib/api';
import { useCarrinhoStore } from '@/store/carrinhoStore';
import { Carrinho, ItemCarrinhoLocal } from '@/types';

function mapCarrinhoToLocal(carrinho: Carrinho): ItemCarrinhoLocal[] {
  return (carrinho.itens || []).map((item) => ({
    id: item.id,
    produto: item.produto,
    quantidade: item.quantidade,
    agendamentoEm: item.agendamentoEm ?? null,
  }));
}

/** Formata uma string ISO 8601 para exibição humana (pt-BR). */
function formatAgendamento(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function useAdicionarAoCarrinho() {
  const sessionId = useCarrinhoStore((s) => s.sessionId);
  const setItens = useCarrinhoStore((s) => s.setItens);
  const abrirCarrinho = useCarrinhoStore((s) => s.abrirCarrinho);

  return useMutation({
    mutationFn: async ({
      produtoId,
      quantidade,
      agendamentoEm,
    }: {
      produtoId: string;
      quantidade: number;
      agendamentoEm?: string;
    }) => {
      const { data } = await api.post<Carrinho>('/carrinho', {
        produtoId,
        quantidade,
        sessionId,
        ...(agendamentoEm ? { agendamentoEm } : {}),
      });
      return { carrinho: data, agendamentoEm };
    },
    onSuccess: ({ carrinho, agendamentoEm }) => {
      setItens(mapCarrinhoToLocal(carrinho));
      abrirCarrinho();

      // Toast diferenciado: agendamento vs produto comum
      if (agendamentoEm) {
        toast.success(`Agendado para ${formatAgendamento(agendamentoEm)}`, {
          description: 'O serviço foi adicionado ao seu carrinho.',
          duration: 4000,
        });
      } else {
        toast.success('Produto adicionado ao carrinho!');
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erro ao adicionar produto');
    },
  });
}

export function useAtualizarItemCarrinho() {
  const sessionId = useCarrinhoStore((s) => s.sessionId);
  const setItens = useCarrinhoStore((s) => s.setItens);

  return useMutation({
    mutationFn: async ({
      itemId,
      quantidade,
    }: {
      itemId: string;
      quantidade: number;
    }) => {
      const { data } = await api.put<Carrinho>('/carrinho', {
        itemId,
        quantidade,
        sessionId,
      });
      return data;
    },
    onSuccess: (data) => {
      setItens(mapCarrinhoToLocal(data));
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erro ao atualizar carrinho');
    },
  });
}

export function useRemoverDoCarrinho() {
  const sessionId = useCarrinhoStore((s) => s.sessionId);
  const setItens = useCarrinhoStore((s) => s.setItens);

  return useMutation({
    mutationFn: async (itemId: string) => {
      const { data } = await api.put<Carrinho>('/carrinho', {
        itemId,
        quantidade: 0,
        sessionId,
      });
      return data;
    },
    onSuccess: (data) => {
      setItens(mapCarrinhoToLocal(data));
      toast.success('Item removido do carrinho');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Erro ao remover item');
    },
  });
}
