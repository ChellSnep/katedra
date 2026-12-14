import { ApiProperty } from '@nestjs/swagger';

export class PaginatedMetaDto {
  @ApiProperty({ example: 1 }) page: number;
  @ApiProperty({ example: 10 }) limit: number;
  @ApiProperty({ example: 47, description: 'Liczba wszystkich rekordów' }) total: number;
  @ApiProperty({ example: 5 }) totalPages: number;
}
