import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { ItemCarrinho } from './item-carrinho.entity';

@Entity('carrinhos')
export class Carrinho {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index()
  @Column({ type: 'varchar', length: 36, name: 'session_id', unique: true })
  sessionId: string;

  @OneToMany(() => ItemCarrinho, (item) => item.carrinho, {
    cascade: true,
    eager: true,
  })
  itens: ItemCarrinho[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
