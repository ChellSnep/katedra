import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';

export class UpdateStockDto {
  @ApiPropertyOptional({ example: 25, minimum: 0, description: 'Nowy stan magazynowy (ustawia wartość)' })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiPropertyOptional({ example: -2, description: 'Zmiana stanu: dodatnia = dostawa, ujemna = sprzedaż' })
  @IsOptional()
  @IsInt()
  delta?: number;
}
