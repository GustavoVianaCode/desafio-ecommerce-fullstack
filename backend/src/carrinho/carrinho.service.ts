import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Carrinho } from './entities/carrinho.entity';
import { ItemCarrinho } from './entities/item-carrinho.entity';
import { Produto } from '../produtos/entities/produto.entity';
import { AdicionarItemDto } from './dto/adicionar-item.dto';
import { AtualizarItemDto } from './dto/atualizar-item.dto';

@Injectable()
export class CarrinhoService {
  constructor(
    @InjectRepository(Carrinho)
    private readonly carrinhoRepository: Repository<Carrinho>,
    @InjectRepository(ItemCarrinho)
    private readonly itemCarrinhoRepository: Repository<ItemCarrinho>,
    @InjectRepository(Produto)
    private readonly produtoRepository: Repository<Produto>,
  ) {}

  private async getOrCreateCarrinho(sessionId: string): Promise<Carrinho> {
    let carrinho = await this.carrinhoRepository.findOne({
      where: { sessionId },
      relations: ['itens', 'itens.produto'],
    });

    if (!carrinho) {
      carrinho = this.carrinhoRepository.create({ sessionId, itens: [] });
      await this.carrinhoRepository.save(carrinho);
    }

    return carrinho;
  }

  async adicionarItem(dto: AdicionarItemDto): Promise<Carrinho> {
    const produto = await this.produtoRepository.findOne({
      where: { id: dto.produtoId },
    });

    if (!produto) {
      throw new NotFoundException(
        `Produto com ID "${dto.produtoId}" não encontrado.`,
      );
    }

    if (produto.estoque < dto.quantidade) {
      throw new BadRequestException(
        `Estoque insuficiente. Disponível: ${produto.estoque} unidades.`,
      );
    }

    // Booking products require a scheduled date/time
    if (produto.exigeAgendamento && !dto.agendamentoEm) {
      throw new BadRequestException(
        'Este serviço exige agendamento. Selecione uma data e horário.',
      );
    }

    const carrinho = await this.getOrCreateCarrinho(dto.sessionId);

    // For booking products, each slot is a separate cart entry (different times = different bookings)
    if (produto.exigeAgendamento) {
      const novoItem = this.itemCarrinhoRepository.create({
        carrinho,
        produto,
        quantidade: dto.quantidade,
        agendamentoEm: dto.agendamentoEm ? new Date(dto.agendamentoEm) : null,
      });
      await this.itemCarrinhoRepository.save(novoItem);
    } else {
      // Check if product already exists in cart (regular products merge quantities)
      const itemExistente = await this.itemCarrinhoRepository.findOne({
        where: {
          carrinho: { id: carrinho.id },
          produto: { id: dto.produtoId },
        },
      });

      if (itemExistente) {
        const novaQuantidade = itemExistente.quantidade + dto.quantidade;
        if (produto.estoque < novaQuantidade) {
          throw new BadRequestException(
            `Estoque insuficiente. Disponível: ${produto.estoque} unidades.`,
          );
        }
        itemExistente.quantidade = novaQuantidade;
        await this.itemCarrinhoRepository.save(itemExistente);
      } else {
        const novoItem = this.itemCarrinhoRepository.create({
          carrinho,
          produto,
          quantidade: dto.quantidade,
          agendamentoEm: null,
        });
        await this.itemCarrinhoRepository.save(novoItem);
      }
    }

    return this.getCarrinho(dto.sessionId);
  }

  async atualizarItem(dto: AtualizarItemDto): Promise<Carrinho> {
    const item = await this.itemCarrinhoRepository.findOne({
      where: { id: dto.itemId },
      relations: ['carrinho', 'produto'],
    });

    if (!item) {
      throw new NotFoundException(`Item não encontrado no carrinho.`);
    }

    if (item.carrinho.sessionId !== dto.sessionId) {
      throw new NotFoundException(`Item não encontrado no carrinho.`);
    }

    if (dto.quantidade === 0) {
      await this.itemCarrinhoRepository.remove(item);
    } else {
      item.quantidade = dto.quantidade;
      await this.itemCarrinhoRepository.save(item);
    }

    return this.getCarrinho(dto.sessionId);
  }

  async getCarrinho(sessionId: string): Promise<Carrinho> {
    const carrinho = await this.carrinhoRepository.findOne({
      where: { sessionId },
      relations: ['itens', 'itens.produto'],
    });

    if (!carrinho) {
      // Return an empty cart representation
      return {
        id: '',
        sessionId,
        itens: [],
        createdAt: new Date(),
      } as Carrinho;
    }

    return carrinho;
  }
}
