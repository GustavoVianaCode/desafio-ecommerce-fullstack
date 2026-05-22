import { Controller, Get, UseGuards } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ProdutosService } from './produtos.service';
import { Produto } from './entities/produto.entity';

@Controller('produtos')
@UseGuards(ThrottlerGuard)
export class ProdutosController {
  constructor(private readonly produtosService: ProdutosService) {}

  /**
   * GET /produtos
   * Returns the complete list of available products
   */
  @Get()
  async findAll(): Promise<Produto[]> {
    return this.produtosService.findAll();
  }
}
