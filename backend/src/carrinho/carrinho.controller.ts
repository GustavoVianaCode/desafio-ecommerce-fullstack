import {
  Controller,
  Post,
  Put,
  Get,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CarrinhoService } from './carrinho.service';
import { AdicionarItemDto } from './dto/adicionar-item.dto';
import { AtualizarItemDto } from './dto/atualizar-item.dto';

@Controller('carrinho')
@UseGuards(ThrottlerGuard)
export class CarrinhoController {
  constructor(private readonly carrinhoService: CarrinhoService) {}

  /**
   * GET /carrinho?sessionId=xxx
   * Returns the current cart for the session
   */
  @Get()
  async getCarrinho(@Query('sessionId') sessionId: string) {
    return this.carrinhoService.getCarrinho(sessionId);
  }

  /**
   * POST /carrinho
   * Adds a product to the cart (creates cart if it doesn't exist)
   */
  @Post()
  async adicionarItem(@Body() dto: AdicionarItemDto) {
    return this.carrinhoService.adicionarItem(dto);
  }

  /**
   * PUT /carrinho
   * Updates item quantity or removes it (quantidade=0 removes the item)
   */
  @Put()
  async atualizarItem(@Body() dto: AtualizarItemDto) {
    return this.carrinhoService.atualizarItem(dto);
  }
}
