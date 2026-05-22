import { IsString, IsUUID, IsInt, Min } from 'class-validator';

export class AtualizarItemDto {
  @IsString()
  @IsUUID()
  itemId: string;

  @IsString()
  sessionId: string;

  /**
   * Setting quantity to 0 removes the item from the cart
   */
  @IsInt()
  @Min(0)
  quantidade: number;
}
