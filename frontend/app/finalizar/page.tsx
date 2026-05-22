import type { Metadata } from 'next';
import { FormFinalizarCompra } from '@/components/FormFinalizarCompra';

export const metadata: Metadata = {
  title: 'Finalizar Compra — EShop',
  description: 'Confirme seus dados e finalize sua compra com segurança.',
};

export default function FinalizarPage() {
  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <FormFinalizarCompra />
      </div>
    </div>
  );
}
