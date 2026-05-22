import { IsString, IsUUID, IsInt, Min, IsOptional, IsISO8601 } from 'class-validator';

export class AdicionarItemDto {
  @IsString()
  @IsUUID()
  produtoId: string;

  @IsInt()
  @Min(1)
  quantidade: number;

  @IsString()
  sessionId: string;

  /**
   * ISO 8601 datetime string for booking products (e.g. "2025-06-15T10:00:00.000Z").
   * Required when the product has exigeAgendamento=true.
   */
  @IsOptional()
  @IsISO8601()
  agendamentoEm?: string;
}
