import { Injectable, Logger } from '@nestjs/common';
import { Pedido } from './entities/pedido.entity';

interface EmailConfirmacaoPedido {
  destinatario: string;
  nomeCliente: string;
  pedido: Pedido;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  /**
   * Simulates sending a confirmation email.
   * In production, this would use Nodemailer with SMTP or an email API
   * (SendGrid, AWS SES, Resend, etc.)
   */
  async enviarConfirmacaoPedido(data: EmailConfirmacaoPedido): Promise<void> {
    const { destinatario, nomeCliente, pedido } = data;

    const itensList = pedido.itens
      .map(
        (item) =>
          `  - ${item.produtoNome} x${item.quantidade} — R$ ${Number(item.subtotal).toFixed(2)}`,
      )
      .join('\n');

    const emailTemplate = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 E-MAIL DE CONFIRMAÇÃO DE PEDIDO (SIMULADO)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Para: ${destinatario}
Assunto: ✅ Pedido #${pedido.id.substring(0, 8).toUpperCase()} confirmado!

Olá, ${nomeCliente}!

Recebemos seu pedido com sucesso e ele está sendo processado.

📦 DETALHES DO PEDIDO
Número: #${pedido.id.substring(0, 8).toUpperCase()}
Data: ${new Date(pedido.createdAt).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })}
Status: ${pedido.status.toUpperCase()}

🛒 ITENS DO PEDIDO
${itensList}

📍 ENDEREÇO DE ENTREGA
${pedido.endereco}

💰 TOTAL DA COMPRA
R$ ${Number(pedido.total).toFixed(2)}

Você receberá atualizações sobre o status da entrega neste e-mail.
Em caso de dúvidas, entre em contato com nosso suporte.

Obrigado por comprar conosco! 🛍️
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;

    // Simulate async email sending (e.g., API call to SMTP)
    await new Promise((resolve) => setTimeout(resolve, 100));

    this.logger.log(`[EMAIL SIMULADO] Enviando para: ${destinatario}`);
    console.log(emailTemplate);
    this.logger.log(`[EMAIL SIMULADO] E-mail enviado com sucesso!`);
  }
}
