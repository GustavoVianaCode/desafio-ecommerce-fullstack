import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Carrinho } from './carrinho.entity';
import { Produto } from '../../produtos/entities/produto.entity';

@Entity('itens_carrinho')
export class ItemCarrinho {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Carrinho, (carrinho) => carrinho.itens, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'carrinho_id' })
  carrinho: Carrinho;

  @ManyToOne(() => Produto, { eager: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'produto_id' })
  produto: Produto;

  @Column({ type: 'int', default: 1 })
  quantidade: number;

  @Column({
    type: 'timestamptz',
    nullable: true,
    name: 'agendamento_em',
    default: null,
  })
  agendamentoEm: Date | null;
}
