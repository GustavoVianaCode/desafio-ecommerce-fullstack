import {
  IsString,
  IsEmail,
  IsArray,
  ValidateNested,
  IsUUID,
  IsInt,
  IsNumber,
  Min,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsISO8601,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ItemPedidoDto {
  @IsUUID()
  produtoId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  produtoNome: string;

  @IsInt()
  @Min(1)
  quantidade: number;

  @IsNumber()
  @Min(0)
  precoUnitario: number;

  /** ISO 8601 datetime for booking items. */
  @IsOptional()
  @IsISO8601()
  agendamentoEm?: string;
}

export class FinalizarCompraDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  nomeCliente: string;

  @IsEmail()
  emailCliente: string;

  @IsString()
  @IsNotEmpty()
  endereco: string;

  @IsString()
  @IsOptional()
  @MaxLength(20)
  telefone?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemPedidoDto)
  itens: ItemPedidoDto[];
}
