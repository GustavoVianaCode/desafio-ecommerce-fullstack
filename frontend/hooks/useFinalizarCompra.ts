import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api';
import { FinalizarCompraResponse, ItemCarrinhoLocal } from '@/types';
import { CheckoutFormData } from '@/lib/validations';

export function useFinalizarCompra() {
  return useMutation({
    mutationFn: async ({
      formData,
      itens,
    }: {
      formData: CheckoutFormData;
      itens: ItemCarrinhoLocal[];
    }) => {
      const payload = {
        nomeCliente: formData.nomeCliente,
        emailCliente: formData.emailCliente,
        endereco: formData.endereco,
        telefone: formData.telefone || undefined,
        itens: itens.map((item) => ({
          produtoId: item.produto.id,
          produtoNome: item.produto.nome,
          quantidade: item.quantidade,
          precoUnitario: item.produto.preco,
          ...(item.agendamentoEm ? { agendamentoEm: item.agendamentoEm } : {}),
        })),
      };

      const { data } = await api.post<FinalizarCompraResponse>(
        '/finalizar-compra',
        payload,
      );
      return data;
    },
  });
}
