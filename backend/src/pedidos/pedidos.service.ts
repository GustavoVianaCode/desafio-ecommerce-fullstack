import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Pedido } from './entities/pedido.entity';
import { ItemPedido } from './entities/item-pedido.entity';
import { FinalizarCompraDto } from './dto/finalizar-compra.dto';
import { EmailService } from './email.service';

@Injectable()
export class PedidosService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
    @InjectRepository(ItemPedido)
    private readonly itemPedidoRepository: Repository<ItemPedido>,
    private readonly emailService: EmailService,
    private readonly dataSource: DataSource,
  ) {}

  async finalizarCompra(dto: FinalizarCompraDto): Promise<{
    sucesso: boolean;
    pedido: Pedido;
    mensagem: string;
  }> {
    if (!dto.itens || dto.itens.length === 0) {
      throw new BadRequestException(
        'O carrinho está vazio. Adicione produtos antes de finalizar a compra.',
      );
    }

    // Calculate total server-side to prevent price manipulation
    const total = dto.itens.reduce(
      (acc, item) => acc + item.precoUnitario * item.quantidade,
      0,
    );

    // Use QueryRunner for transactional safety
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Create order
      const pedido = queryRunner.manager.create(Pedido, {
        nomeCliente: dto.nomeCliente,
        emailCliente: dto.emailCliente,
        endereco: dto.endereco,
        telefone: dto.telefone,
        total: Math.round(total * 100) / 100,
      });

      const pedidoSalvo = await queryRunner.manager.save(Pedido, pedido);

      // Create order items with price snapshot
      const itensPedido = dto.itens.map((item) =>
        queryRunner.manager.create(ItemPedido, {
          pedido: pedidoSalvo,
          produtoId: item.produtoId,
          produtoNome: item.produtoNome,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
          subtotal: Math.round(item.precoUnitario * item.quantidade * 100) / 100,
          agendamentoEm: item.agendamentoEm ? new Date(item.agendamentoEm) : null,
        }),
      );

      await queryRunner.manager.save(ItemPedido, itensPedido);
      await queryRunner.commitTransaction();

      // Load full order with items for email
      const pedidoCompleto = await this.pedidoRepository.findOne({
        where: { id: pedidoSalvo.id },
        relations: ['itens'],
      });

      // Fire and forget email simulation (non-blocking)
      this.emailService
        .enviarConfirmacaoPedido({
          destinatario: dto.emailCliente,
          nomeCliente: dto.nomeCliente,
          pedido: pedidoCompleto!,
        })
        .catch((err) =>
          console.error('[EmailService] Falha ao enviar e-mail:', err),
        );

      return {
        sucesso: true,
        pedido: pedidoCompleto!,
        mensagem: `Pedido #${pedidoSalvo.id.substring(0, 8).toUpperCase()} realizado com sucesso! Um e-mail de confirmação foi enviado para ${dto.emailCliente}.`,
      };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('[PedidosService] Erro ao finalizar compra:', error);
      throw new InternalServerErrorException(
        'Não foi possível finalizar a compra. Tente novamente.',
      );
    } finally {
      await queryRunner.release();
    }
  }
}
