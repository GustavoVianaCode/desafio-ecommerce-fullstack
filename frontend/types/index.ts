// ─── Domain Types ────────────────────────────────────────────────────────────

export interface Produto {
  id: string;
  nome: string;
  descricao: string;
  preco: number;
  imagemUrl: string;
  estoque: number;
  categoria: string;
  exigeAgendamento: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ItemCarrinho {
  id: string;
  produto: Produto;
  quantidade: number;
  agendamentoEm: string | null;
}

export interface Carrinho {
  id: string;
  sessionId: string;
  itens: ItemCarrinho[];
  createdAt: string;
}

export interface ItemPedido {
  id: string;
  produtoId: string;
  produtoNome: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
  agendamentoEm: string | null;
}

export interface Pedido {
  id: string;
  nomeCliente: string;
  emailCliente: string;
  endereco: string;
  telefone?: string;
  total: number;
  status: 'pendente' | 'confirmado' | 'cancelado';
  itens: ItemPedido[];
  createdAt: string;
}

// ─── API Response Types ───────────────────────────────────────────────────────

export interface FinalizarCompraResponse {
  sucesso: boolean;
  pedido: Pedido;
  mensagem: string;
}

// ─── Store Types ─────────────────────────────────────────────────────────────

export interface ItemCarrinhoLocal {
  id: string; // item cart ID from backend
  produto: Produto;
  quantidade: number;
  agendamentoEm: string | null;
}

export interface CarrinhoState {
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

// ─── Form Types ───────────────────────────────────────────────────────────────

export interface CheckoutFormData {
  nomeCliente: string;
  emailCliente: string;
  endereco: string;
  telefone?: string;
}
