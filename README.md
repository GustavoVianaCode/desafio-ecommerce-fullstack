# E-Commerce Shopping Cart — Desafio Técnico Full Stack

API REST com NestJS + PostgreSQL e frontend Next.js implementando um fluxo completo de e-commerce: catálogo de produtos, carrinho por sessão, checkout e confirmação de pedido. Inclui um diferencial de **booking** para produtos do tipo serviço.

---

## Arquitetura

```
.
├── backend/           # NestJS API (porta 3001)
├── frontend/          # Next.js 14 App Router (porta 3000)
└── docker-compose.yml # PostgreSQL 16
```

### Stack

| Camada | Tecnologia |
|---|---|
| **Frontend** | Next.js 14 (App Router) + TypeScript |
| **Estilos** | Tailwind CSS v4 |
| **Estado servidor** | TanStack Query v5 |
| **Estado cliente** | Zustand (persistido no localStorage) |
| **Formulários** | React Hook Form + Zod |
| **Backend** | NestJS + TypeScript |
| **ORM** | TypeORM (`synchronize: true` em dev) |
| **Banco de Dados** | PostgreSQL 16 |
| **Notificações** | Sonner (toast) |

---

## Pré-requisitos

- Node.js >= 18
- Docker + Docker Compose
- npm >= 9

---

## Como rodar localmente

### 1. Banco de dados (PostgreSQL via Docker)

```bash
docker-compose up -d
```

Aguarde o container `ecommerce_db` subir (~10s). Verifique com `docker ps`.

### 2. Backend

```bash
cd backend
npm install
npm run start:dev
```

Disponível em `http://localhost:3001`. Na primeira execução o TypeORM cria as tabelas automaticamente e o seed insere os produtos.

### 3. Frontend

Em um novo terminal:

```bash
cd frontend
npm install
npm run dev
```

Disponível em `http://localhost:3000`.

---

## Endpoints da API

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET` | `/produtos` | Lista todos os produtos |
| `GET` | `/carrinho?sessionId=xxx` | Retorna o carrinho da sessão |
| `POST` | `/carrinho` | Adiciona produto ao carrinho |
| `PUT` | `/carrinho` | Atualiza quantidade ou remove item (`quantidade: 0`) |
| `POST` | `/finalizar-compra` | Finaliza a compra e registra o pedido |

### Exemplos

#### POST /carrinho (produto regular)
```json
{
  "produtoId": "uuid-do-produto",
  "quantidade": 2,
  "sessionId": "uuid-da-sessao"
}
```

#### POST /carrinho (serviço com agendamento)
```json
{
  "produtoId": "uuid-do-servico",
  "quantidade": 1,
  "sessionId": "uuid-da-sessao",
  "agendamentoEm": "2025-06-15T14:00:00.000Z"
}
```
> Produtos com `exigeAgendamento: true` retornam **400** se `agendamentoEm` não for fornecido.

#### POST /finalizar-compra
```json
{
  "nomeCliente": "João da Silva",
  "emailCliente": "joao@exemplo.com",
  "endereco": "Rua das Flores, 123 — SP",
  "telefone": "(11) 99999-0000",
  "itens": [
    {
      "produtoId": "uuid",
      "produtoNome": "PlayStation 5 Slim",
      "quantidade": 1,
      "precoUnitario": 4499.00
    }
  ]
}
```

---

## Diferencial: Booking de Serviços

Produtos da categoria **Serviços** têm `exigeAgendamento: true`. Ao clicar em "Agendar", o usuário vê um modal com date picker nativo + grade de horários disponíveis (08:00–18:00 a cada 30 min). A data/hora fica gravada em `itens_carrinho.agendamento_em` e `itens_pedido.agendamento_em` (ISO 8601 / timestamptz).

Produtos de serviço no seed:

| Produto | Preço |
|---|---|
| Consultoria de TI — 1 hora | R$ 350,00 |
| Sessão de Fotografia Profissional | R$ 680,00 |
| Personal Trainer — Aula Presencial | R$ 180,00 |

---

## Decisões Técnicas

**Carrinho por sessionId, sem autenticação.** Escolhi não implementar auth para manter o escopo focado no fluxo de compra. O `sessionId` é gerado no cliente (UUID v4) e persistido no `localStorage` via Zustand. Isso simula sessão de usuário anônimo, que é o padrão em e-commerces como IKEA e Mercado Livre antes do login.

**TypeORM `synchronize: true` em desenvolvimento.** Evita migrações manuais durante o desafio. Em produção, isso seria desativado e substituído por migrações versionadas (`typeorm migration:run`).

**TanStack Query para estado de servidor.** Separar o estado do servidor (dados da API) do estado do cliente (carrinho, UI) reduz acoplamento. O `staleTime` de 5 minutos nos produtos evita refetch desnecessário e, combinado com `React.memo` nos cards, elimina re-renders em cascata quando o carrinho muda.

**Zustand com seletores granulares.** Em vez de chamar `useCarrinhoStore()` e pegar o objeto inteiro, cada componente subscreve apenas o slice que usa (`useTotalItens`, `useCarrinhoItens`, etc.). Com isso, a Navbar só re-renderiza quando a contagem de itens muda, não quando o drawer abre/fecha.

**Checkout com `QueryRunner` transacional.** O `POST /finalizar-compra` usa uma transaction explícita: cria o pedido e todos os itens de uma vez. Se qualquer INSERT falhar, tudo é revertido. Isso evita pedidos com itens faltando no banco.

**Booking sem biblioteca de calendário.** Usei `<input type="date">` e `<input type="time">` nativos (dark-themed via CSS) e uma grade de slots pré-definidos. A decisão foi consciente: sem dependência externa, sem bundle maior, comportamento previsível entre navegadores modernos.

---

## Segurança

| Mecanismo | Descrição |
|---|---|
| **Helmet** | Headers HTTP de segurança (XSS, clickjacking, MIME sniffing) |
| **CORS** | Restrito ao `CORS_ORIGIN` configurado |
| **Rate Limiting** | 100 req/15min por IP (`@nestjs/throttler`) |
| **Validação de DTOs** | `class-validator` + `class-transformer` com `whitelist: true` |
| **SQL Injection** | TypeORM com queries parametrizadas |
| **Transações DB** | `QueryRunner` para atomicidade no checkout |

---

## Schema do banco

```sql
produtos        — id, nome, descricao, preco, imagem_url, estoque, categoria,
                   exige_agendamento (bool)
carrinhos       — id, session_id (unique, indexed)
itens_carrinho  — id, carrinho_id (FK→CASCADE), produto_id (FK→CASCADE),
                   quantidade, agendamento_em (timestamptz nullable)
pedidos         — id, nome_cliente, email_cliente, endereco, telefone, total,
                   status (enum: pendente|confirmado|cancelado)
itens_pedido    — id, pedido_id (FK), produto_id (uuid snapshot), produto_nome,
                   quantidade, preco_unitario, subtotal,
                   agendamento_em (timestamptz nullable)
```

---

## Estrutura do projeto

```
backend/src/
├── main.ts                          # Bootstrap: Helmet, CORS, ValidationPipe global
├── app.module.ts                    # Módulo raiz: TypeORM, Throttler, Config
├── produtos/                        # GET /produtos
│   ├── entities/produto.entity.ts
│   ├── produtos.service.ts          # Seed versionado na inicialização
│   └── produtos.controller.ts
├── carrinho/                        # GET, POST, PUT /carrinho
│   ├── entities/ (Carrinho, ItemCarrinho)
│   ├── dto/ (AdicionarItem, AtualizarItem)
│   ├── carrinho.service.ts          # Gerenciamento de sessão + validação de booking
│   └── carrinho.controller.ts
├── pedidos/                         # POST /finalizar-compra
│   ├── entities/ (Pedido, ItemPedido)
│   ├── dto/finalizar-compra.dto.ts
│   ├── email.service.ts             # Simulação de e-mail (console log)
│   └── pedidos.service.ts           # Transação com QueryRunner
└── common/
    └── filters/http-exception.filter.ts

frontend/
├── app/
│   ├── layout.tsx        # Root layout: Providers, Navbar, Drawer, Toaster
│   ├── page.tsx          # Home — listagem de produtos com skeleton loading
│   └── finalizar/
│       └── page.tsx      # Checkout
├── components/
│   ├── Navbar.tsx         # Contador de itens com seletor granular Zustand
│   ├── ProdutoCard.tsx    # React.memo + useCallback — sem re-renders desnecessários
│   ├── CarrinhoDrawer.tsx # Drawer lateral com seletores granulares
│   ├── ItemCarrinho.tsx   # Controles de quantidade
│   ├── BookingModal.tsx   # Modal de agendamento (date/time nativos)
│   └── FormFinalizarCompra.tsx  # React Hook Form + Zod + exibição de agendamentos
├── hooks/
│   ├── useProdutos.ts        # TanStack Query — staleTime 5min
│   ├── useCarrinho.ts        # Mutations: adicionar, atualizar, remover
│   └── useFinalizarCompra.ts # Mutation: POST /finalizar-compra
├── store/
│   └── carrinhoStore.ts   # Zustand + seletores granulares + persistência localStorage
├── lib/
│   ├── api.ts             # Axios com interceptors de erro
│   ├── validations.ts     # Zod schemas do checkout
│   └── query-provider.tsx # TanStack Query Provider
└── types/index.ts         # Interfaces TypeScript compartilhadas
```

---

## Variáveis de ambiente

### Backend (`.env`)
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=ecommerce_user
DB_PASSWORD=ecommerce_pass
DB_DATABASE=ecommerce_db
PORT=3001
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development
```

### Frontend (`.env.local`)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

---

## Resetar dados

```bash
# Parar e remover os volumes (apaga todos os dados)
docker-compose down -v

# Subir novamente — o seed recria tudo automaticamente
docker-compose up -d
```
