import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Produto } from '@/types';

export function useProdutos() {
  return useQuery<Produto[]>({
    queryKey: ['produtos'],
    queryFn: async () => {
      const { data } = await api.get<Produto[]>('/produtos');
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
