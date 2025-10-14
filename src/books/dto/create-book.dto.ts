import { 
  IsString, 
  IsNotEmpty, 
  IsNumber, 
  IsBoolean, 
  IsDateString, 
  IsISBN, 
  Min, 
  IsOptional 
} from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookDto {
  @ApiProperty({ 
    description: 'Título del libro', 
    example: 'Matar a un ruiseñor' 
  })
  @IsNotEmpty()
  @IsString()
  titulo: string;

  @ApiProperty({ 
    description: 'Autor del libro', 
    example: 'Harper Lee' 
  })
  @IsNotEmpty()
  @IsString()
  autor: string;

  @ApiProperty({ 
    description: 'Año de publicación del libro', 
    example: 1960,
    minimum: 1
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  año_publicacion: number;

  @ApiProperty({ 
    description: 'Editorial del libro', 
    example: 'HarperCollins' 
  })
  @IsNotEmpty()
  @IsString()
  editorial: string;

  @ApiProperty({ 
    description: 'Número de ejemplares disponibles', 
    example: 4,
    minimum: 0
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(0)
  @Transform(({ value }) => parseInt(value))
  ejemplares_disponibles: number;

  @ApiProperty({ 
    description: 'Fecha de adquisición del libro (formato ISO)', 
    example: '2023-12-03T05:00:00.845Z' 
  })
  @IsNotEmpty()
  @IsDateString()
  fecha_adquisicion: string;

  @ApiProperty({ 
    description: 'Género del libro', 
    example: 'Drama social' 
  })
  @IsNotEmpty()
  @IsString()
  genero: string;

  @ApiProperty({ 
    description: 'ISBN del libro (identificador único)', 
    example: '978-0-06-112008-4' 
  })
  @IsNotEmpty()
  @IsString()
  // @IsISBN() // Descomentamos si queremos validación estricta de ISBN
  isbn: string;

  @ApiProperty({ 
    description: 'Número de páginas del libro', 
    example: 281,
    minimum: 1
  })
  @IsNotEmpty()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => parseInt(value))
  numero_paginas: number;

  @ApiProperty({ 
    description: 'Indica si el libro está prestado actualmente', 
    example: false 
  })
  @IsNotEmpty()
  @IsBoolean()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return Boolean(value);
  })
  prestado: boolean;
}