'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  User,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Calendar,
} from 'lucide-react';
import Link from 'next/link';
import { checkoutSchema, CheckoutFormData } from '@/lib/validations';
import { useCarrinhoStore, useCarrinhoItens, useTotalPreco } from '@/store/carrinhoStore';
import { useFinalizarCompra } from '@/hooks/useFinalizarCompra';
import { useState } from 'react';
import { Pedido } from '@/types';

function InputField({
  id,
  label,
  icon: Icon,
  error,
  type = 'text',
  placeholder,
  ...rest
}: {
  id: string;
  label: string;
  icon: React.ElementType;
  error?: string;
  type?: string;
  placeholder?: string;
  [key: string]: unknown;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
        />
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          className={`w-full bg-gray-800/70 border ${
            error ? 'border-red-500/70' : 'border-gray-700'
          } text-white placeholder-gray-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 ${
            error ? 'focus:ring-red-500/50' : 'focus:ring-violet-500/50'
          } focus:border-transparent transition-all`}
          {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      </div>
      {error && <p className="text-red-400 text-xs mt-1.5 ml-1">{error}</p>}
    </div>
  );
}

function TextareaField({
  id,
  label,
  icon: Icon,
  error,
  placeholder,
  ...rest
}: {
  id: string;
  label: string;
  icon: React.ElementType;
  error?: string;
  placeholder?: string;
  [key: string]: unknown;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={16}
          className="absolute left-3.5 top-3.5 text-gray-500 pointer-events-none"
        />
        <textarea
          id={id}
          rows={3}
          placeholder={placeholder}
          className={`w-full bg-gray-800/70 border ${
            error ? 'border-red-500/70' : 'border-gray-700'
          } text-white placeholder-gray-600 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 ${
            error ? 'focus:ring-red-500/50' : 'focus:ring-violet-500/50'
          } focus:border-transparent transition-all resize-none`}
          {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      </div>
      {error && <p className="text-red-400 text-xs mt-1.5 ml-1">{error}</p>}
    </div>
  );
}

export function FormFinalizarCompra() {
  const router = useRouter();
  const itens = useCarrinhoItens();
  const total = useTotalPreco();
  const limparCarrinho = useCarrinhoStore((s) => s.limparCarrinho);
  const { mutateAsync: finalizarCompra, isPending } = useFinalizarCompra();
  const [pedidoConcluido, setPedidoConcluido] = useState<Pedido | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutSchema),
  });

  const formatPreco = (preco: number) =>
    new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(preco);

  const onSubmit = async (data: CheckoutFormData) => {
    if (itens.length === 0) {
      toast.error('Seu carrinho está vazio!');
      return;
    }

    try {
      const result = await finalizarCompra({ formData: data, itens });
      setPedidoConcluido(result.pedido);
      limparCarrinho();
      toast.success('Pedido realizado com sucesso!');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Erro ao finalizar compra';
      toast.error(message);
    }
  };

  // Success state
  if (pedidoConcluido) {
    return (
      <div className="flex flex-col items-center text-center py-12 px-4 max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mb-6 animate-pulse-once">
          <CheckCircle2 size={40} className="text-green-400" />
        </div>

        <h2 className="text-2xl font-bold text-white mb-2">Pedido Confirmado!</h2>
        <p className="text-gray-400 text-sm mb-1">
          Número do pedido:{' '}
          <span className="text-violet-400 font-mono font-bold">
            #{pedidoConcluido.id.substring(0, 8).toUpperCase()}
          </span>
        </p>
        <p className="text-gray-500 text-sm mb-8">
          Um e-mail de confirmação foi enviado para{' '}
          <span className="text-gray-300">{pedidoConcluido.emailCliente}</span>
        </p>

        <div className="w-full bg-gray-800/50 rounded-2xl border border-gray-700/50 p-4 mb-6 text-left space-y-2">
          <h3 className="text-white font-semibold text-sm mb-3">Resumo do Pedido</h3>
          {pedidoConcluido.itens.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-400">
                {item.produtoNome} × {item.quantidade}
              </span>
              <span className="text-white">{formatPreco(item.subtotal)}</span>
            </div>
          ))}
          <div className="border-t border-gray-700 pt-2 flex justify-between font-bold">
            <span className="text-white">Total</span>
            <span className="text-violet-400">{formatPreco(pedidoConcluido.total)}</span>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-500 text-white font-bold px-8 py-3 rounded-xl transition-all duration-200 active:scale-95"
        >
          Continuar Comprando
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
      {/* Form */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="p-2 rounded-xl text-gray-500 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h2 className="text-xl font-bold text-white">Dados para entrega</h2>
        </div>

        <form
          id="form-checkout"
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          <InputField
            id="nomeCliente"
            label="Nome completo *"
            icon={User}
            placeholder="João da Silva"
            error={errors.nomeCliente?.message}
            {...register('nomeCliente')}
          />

          <InputField
            id="emailCliente"
            label="E-mail *"
            icon={Mail}
            type="email"
            placeholder="joao@exemplo.com"
            error={errors.emailCliente?.message}
            {...register('emailCliente')}
          />

          <TextareaField
            id="endereco"
            label="Endereço completo *"
            icon={MapPin}
            placeholder="Rua das Flores, 123, Apto 45 — Jardim Primavera, São Paulo, SP — CEP 01234-567"
            error={errors.endereco?.message}
            {...register('endereco')}
          />

          <InputField
            id="telefone"
            label="Telefone (opcional)"
            icon={Phone}
            type="tel"
            placeholder="(11) 99999-0000"
            error={errors.telefone?.message}
            {...register('telefone')}
          />

          <button
            id="btn-confirmar-pedido"
            type="submit"
            disabled={isPending || itens.length === 0}
            className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 disabled:from-gray-700 disabled:to-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all duration-200 active:scale-95 mt-2"
          >
            {isPending ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Processando pedido...
              </>
            ) : (
              <>
                <ShoppingBag size={18} />
                Confirmar Pedido — {formatPreco(total)}
              </>
            )}
          </button>
        </form>
      </div>

      {/* Order summary */}
      <div>
        <h2 className="text-xl font-bold text-white mb-6">Resumo do Pedido</h2>

        <div className="bg-gray-800/40 rounded-2xl border border-gray-700/50 overflow-hidden">
          <div className="divide-y divide-gray-700/50 max-h-96 overflow-y-auto">
            {itens.map((item) => (
              <div key={item.id} className="flex items-start gap-3 p-4">
                <div className="w-10 h-10 rounded-lg bg-gray-700 flex-shrink-0 overflow-hidden relative mt-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.produto.imagemUrl}
                    alt={item.produto.nome}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">
                    {item.produto.nome}
                  </p>
                  <p className="text-gray-500 text-xs">Qty: {item.quantidade}</p>
                  {item.agendamentoEm && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-md px-1.5 py-0.5 w-fit">
                      <Calendar size={9} />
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
                </div>
                <p className="text-white font-semibold text-sm flex-shrink-0">
                  {formatPreco(item.produto.preco * item.quantidade)}
                </p>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-700 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Subtotal</span>
              <span className="text-white">{formatPreco(total)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Frete</span>
              <span className="text-green-400">Grátis</span>
            </div>
            <div className="flex justify-between font-bold text-base pt-2 border-t border-gray-700">
              <span className="text-white">Total</span>
              <span className="text-violet-400">{formatPreco(total)}</span>
            </div>
          </div>
        </div>

        {itens.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p className="text-sm">Nenhum item no carrinho</p>
            <Link
              href="/"
              className="text-violet-400 hover:text-violet-300 text-sm font-medium mt-2 block transition-colors"
            >
              Ir para produtos
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
