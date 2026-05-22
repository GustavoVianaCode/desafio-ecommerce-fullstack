import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { ItemPedido } from './item-pedido.entity';

export enum StatusPedido {
  PENDENTE = 'pendente',
  CONFIRMADO = 'confirmado',
  CANCELADO = 'cancelado',
}

@Entity('pedidos')
export class Pedido {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, name: 'nome_cliente' })
  nomeCliente: string;

  @Column({ type: 'varchar', length: 255, name: 'email_cliente' })
  emailCliente: string;

  @Column({ type: 'text' })
  endereco: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  telefone: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  total: number;

  @Column({
    type: 'enum',
    enum: StatusPedido,
    default: StatusPedido.CONFIRMADO,
  })
  status: StatusPedido;

  @OneToMany(() => ItemPedido, (item) => item.pedido, {
    cascade: true,
    eager: true,
  })
  itens: ItemPedido[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
