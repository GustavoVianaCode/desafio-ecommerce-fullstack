import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { PedidosService } from './pedidos.service';
import { FinalizarCompraDto } from './dto/finalizar-compra.dto';

@Controller('finalizar-compra')
@UseGuards(ThrottlerGuard)
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  /**
   * POST /finalizar-compra
   * Finalizes the purchase, creates the order and sends confirmation email
   */
  @Post()
  async finalizarCompra(@Body() dto: FinalizarCompraDto) {
    return this.pedidosService.finalizarCompra(dto);
  }
}
