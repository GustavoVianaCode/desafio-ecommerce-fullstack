import { z } from 'zod';

export const checkoutSchema = z.object({
  nomeCliente: z
    .string()
    .min(3, 'Nome deve ter pelo menos 3 caracteres')
    .max(255, 'Nome muito longo')
    .trim(),

  emailCliente: z
    .string()
    .email('Informe um e-mail válido')
    .max(255, 'E-mail muito longo')
    .trim()
    .toLowerCase(),

  endereco: z
    .string()
    .min(10, 'Informe o endereço completo (mínimo 10 caracteres)')
    .max(500, 'Endereço muito longo')
    .trim(),

  telefone: z
    .string()
    .regex(/^(\+55)?[\s-]?\(?[1-9]{2}\)?[\s-]?[9]?[0-9]{4}[\s-]?[0-9]{4}$/, {
      message: 'Informe um telefone válido (ex: (11) 99999-0000)',
    })
    .optional()
    .or(z.literal('')),
});

export type CheckoutFormData = z.infer<typeof checkoutSchema>;
