import { PartialType, OmitType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { CreateBookDto } from './create-book.dto';
import { Transform } from 'class-transformer';
import { IsBoolean, IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';


export class UpdateBookDto extends PartialType(OmitType(CreateBookDto, ['isbn'] as const)) {
  @ApiProperty({ 
    description: 'Título del libro (opcional para actualización)', 
    example: 'Matar a un ruiseñor',
    required: false 
  })
  @IsOptional()
  @IsString()
  titulo?: string;

  @ApiProperty({ 
    description: 'Autor del libro (opcional para actualización)', 
    example: 'Harper Lee',
    required: false 
  })
  @IsOptional()
  @IsString()
  autor?: string;

  @ApiProperty({ 
    description: 'Año de publicación (opcional para actualización)', 
    example: 1960,
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => (value === undefined || value === null || value === '' ? value : parseInt(value)))
  año_publicacion?: number;

  @ApiProperty({ 
    description: 'Editorial (opcional para actualización)', 
    example: 'HarperCollins',
    required: false 
  })
  @IsOptional()
  @IsString()
  editorial?: string;

  @ApiProperty({ 
    description: 'Ejemplares disponibles (opcional para actualización)', 
    example: 4,
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Transform(({ value }) => (value === undefined || value === null || value === '' ? value : parseInt(value)))
  ejemplares_disponibles?: number;

  @ApiProperty({ 
    description: 'Fecha de adquisición (opcional para actualización)', 
    example: '2023-12-03T05:00:00.845Z',
    required: false 
  })
  @IsOptional()
  @IsDateString()
  fecha_adquisicion?: string;

  @ApiProperty({ 
    description: 'Género (opcional para actualización)', 
    example: 'Drama social',
    required: false 
  })
  @IsOptional()
  @IsString()
  genero?: string;

  @ApiProperty({ 
    description: 'Número de páginas (opcional para actualización)', 
    example: 281,
    required: false 
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Transform(({ value }) => (value === undefined || value === null || value === '' ? value : parseInt(value)))
  numero_paginas?: number;

  @ApiProperty({ 
    description: 'Estado de préstamo (opcional para actualización)', 
    example: false,
    required: false 
  })
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return value;
    if (typeof value === 'string') {
      return ['true', '1', 'si', 'sí'].includes(value.toLowerCase());
    }
    return Boolean(value);
  })
  prestado?: boolean;
}