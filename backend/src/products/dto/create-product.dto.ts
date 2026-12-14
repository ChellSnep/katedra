import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, IsUrl, IsUUID, Max, MaxLength, Min,
} from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateProductDto {
  @ApiProperty({ example: "Player's Handbook", maxLength: 150 })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name: string;

  @ApiProperty({ example: 'Podstawowy podręcznik gracza D&D 5e (wydanie polskie)' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 149.99, minimum: 0, description: 'Cena w PLN, maks. 2 miejsca po przecinku' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  price: number;

  @ApiProperty({ example: 12, minimum: 0, description: 'Stan magazynowy (liczba całkowita)' })
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'DND5E-PHB-PL', maxLength: 40, description: 'Unikalny kod produktu' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  sku: string;

  @ApiPropertyOptional({ example: 'https://example.com/phb.jpg', maxLength: 500, nullable: true })
  @IsOptional()
  @IsUrl()
  @MaxLength(500)
  imageUrl?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ default: false, description: 'Czy produkt ma być w widoku Bestsellers' })
  @IsOptional()
  @IsBoolean()
  isBestseller?: boolean;

  @ApiProperty({ format: 'uuid', description: 'Id istniejącej kategorii' })
  @IsUUID()
  categoryId: string;

  @ApiPropertyOptional({ format: 'uuid', nullable: true, description: 'Id systemu gry (opcjonalnie)' })
  @IsOptional()
  @IsUUID()
  gameSystemId?: string | null;
}
