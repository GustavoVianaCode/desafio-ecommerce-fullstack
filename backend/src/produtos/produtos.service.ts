import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Produto } from './entities/produto.entity';

// ─── Versão do seed — incremente para forçar reseed automático ─────────────────
const SEED_VERSION = 2;

const PRODUTOS_SEED: Partial<Produto>[] = [
  // ─── Smartphones ──────────────────────────────────────────────────────────────
  {
    nome: 'Samsung Galaxy S24 Ultra 256GB',
    descricao:
      'O flagship da Samsung com câmera de 200MP, S Pen integrada, tela Dynamic AMOLED 2X de 6,8" QHD+ 120Hz, Snapdragon 8 Gen 3, bateria de 5000mAh e carregamento de 45W. Disponível em Titanium Black.',
    preco: 5499.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&q=80',
    estoque: 45,
    categoria: 'Smartphones',
    exigeAgendamento: false,
  },
  // ─── Computadores ─────────────────────────────────────────────────────────────
  {
    nome: 'MacBook Air M3 13" 8GB/256GB',
    descricao:
      'O notebook mais fino e leve da Apple com o chip M3 de última geração. Tela Liquid Retina de 13,6", até 18h de bateria, câmera FaceTime 1080p e áudio Spatial Audio com Dolby Atmos. Midnight.',
    preco: 10999.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80',
    estoque: 28,
    categoria: 'Computadores',
    exigeAgendamento: false,
  },
  // ─── Áudio ────────────────────────────────────────────────────────────────────
  {
    nome: 'Sony WH-1000XM5 Headphone ANC',
    descricao:
      'Referência mundial em cancelamento de ruído ativo com 8 microfones e processador V1. Autonomia de 30 horas, áudio LDAC Hi-Res, fones ultraleves de 250g e chamadas cristalinas com IA.',
    preco: 1899.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
    estoque: 70,
    categoria: 'Áudio',
    exigeAgendamento: false,
  },
  // ─── Wearables ────────────────────────────────────────────────────────────────
  {
    nome: 'Apple Watch Series 9 GPS 45mm',
    descricao:
      'Smartwatch mais avançado da Apple com chip S9, tela Always-On Retina de 2000 nits, monitoramento de oxigênio no sangue, ECG, detecção de acidente e Siri no pulso. Meia-noite.',
    preco: 3299.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
    estoque: 55,
    categoria: 'Wearables',
    exigeAgendamento: false,
  },
  // ─── Fotografia ───────────────────────────────────────────────────────────────
  {
    nome: 'Sony Alpha 7C II Full-Frame',
    descricao:
      'Câmera mirrorless full-frame compacta com sensor BSI CMOS de 33MP, estabilização de imagem de 7 pontos de parada, autofoco por IA com rastreamento em tempo real, vídeo 4K 60fps e Wi-Fi.',
    preco: 15999.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80',
    estoque: 12,
    categoria: 'Fotografia',
    exigeAgendamento: false,
  },
  // ─── Tablets ──────────────────────────────────────────────────────────────────
  {
    nome: 'iPad Pro 11" M4 WiFi 256GB',
    descricao:
      'O iPad mais fino já criado com display Ultra Retina XDR OLED tandem de 11", chip M4 com Neural Engine de 38 TOPS, compatível com Apple Pencil Pro e Magic Keyboard Folio. Preto espacial.',
    preco: 9999.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80',
    estoque: 35,
    categoria: 'Tablets',
    exigeAgendamento: false,
  },
  // ─── Games ────────────────────────────────────────────────────────────────────
  {
    nome: 'PlayStation 5 Slim + 2 Controles',
    descricao:
      'Console PlayStation 5 Slim com SSD ultrarrápido de 1TB, leitor de disco integrado, resolução até 8K e ray tracing nativo. Acompanha DualSense Midnight Black + DualSense White.',
    preco: 4499.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=600&q=80',
    estoque: 20,
    categoria: 'Games',
    exigeAgendamento: false,
  },
  // ─── Áudio portátil ───────────────────────────────────────────────────────────
  {
    nome: 'JBL Xtreme 3 Bluetooth 100W',
    descricao:
      'Caixa de som portátil premium com 100W de potência, JBL PartyBoost para conectar múltiplos falantes, resistência IP67, autonomia de 15 horas, carregamento powerbank e alça para transporte.',
    preco: 1299.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80',
    estoque: 90,
    categoria: 'Áudio',
    exigeAgendamento: false,
  },
  // ─── Serviços (exigem agendamento) ──────────────────────────────────────────
  {
    nome: 'Consultoria de TI — 1 hora',
    descricao:
      'Sessão individual de consultoria com especialista em tecnologia. Diagnóstico de infraestrutura, segurança, cloud e arquitetura de software. Atendimento 100% online via videoconferência.',
    preco: 350.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1551434678-e076c223a692?w=600&q=80',
    estoque: 20,
    categoria: 'Serviços',
    exigeAgendamento: true,
  },
  {
    nome: 'Sessão de Fotografia Profissional',
    descricao:
      'Sessão fotográfica de 2 horas com fotógrafo profissional. Inclui edição de até 30 fotos em alta resolução, entrega digital em 5 dias úteis. Ideal para portfólio, redes sociais e eventos.',
    preco: 680.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=600&q=80',
    estoque: 15,
    categoria: 'Serviços',
    exigeAgendamento: true,
  },
  {
    nome: 'Personal Trainer — Aula Presencial',
    descricao:
      'Treino personalizado de 1 hora com personal trainer certificado CREF. Avaliação física inicial, montagem de planilha de treino e acompanhamento individualizado. Primeira aula com análise postural gratuita.',
    preco: 180.0,
    imagemUrl:
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80',
    estoque: 30,
    categoria: 'Serviços',
    exigeAgendamento: true,
  },
];

@Injectable()
export class ProdutosService implements OnApplicationBootstrap {
  constructor(
    @InjectRepository(Produto)
    private readonly produtosRepository: Repository<Produto>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedProdutos();
  }

  private async seedProdutos() {
    try {
      // Check if this seed version has already been applied via a sentinel record
      const sentinel = await this.produtosRepository.findOne({
        where: { nome: `__seed_v${SEED_VERSION}__` },
      });

      if (sentinel) {
        return; // Already on this version — nothing to do
      }

      console.log(
        `🌱 Aplicando seed v${SEED_VERSION} — limpando dados anteriores...`,
      );

      // TypeORM's delete({}) throws when no condition is given (safety guard).
      // Use raw TRUNCATE CASCADE instead — PostgreSQL propagates to itens_carrinho
      // via the ON DELETE CASCADE FK that TypeORM created on synchronize.
      await this.produtosRepository.query(
        'TRUNCATE TABLE produtos CASCADE',
      );

      // Insert fresh seed data
      await this.produtosRepository.save(PRODUTOS_SEED);

      // Insert version sentinel (hidden from the API via categoria filter)
      await this.produtosRepository.save({
        nome: `__seed_v${SEED_VERSION}__`,
        descricao: 'Seed version sentinel — do not remove.',
        preco: 0,
        imagemUrl: '',
        estoque: 0,
        categoria: '__seed__',
        exigeAgendamento: false,
      });

      console.log(
        `✅ Seed v${SEED_VERSION}: ${PRODUTOS_SEED.length} produtos inseridos!`,
      );
    } catch (err) {
      console.error('❌ Erro ao aplicar seed de produtos:', err);
    }
  }

  async findAll(): Promise<Produto[]> {
    return this.produtosRepository.find({
      where: { categoria: Not('__seed__') },
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Produto | null> {
    return this.produtosRepository.findOne({ where: { id } });
  }
}
