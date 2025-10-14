import { PartialType, OmitType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { CreateBookDto } from './create-book.dto';

// Omitimos el ISBN ya que es el ID del documento y no debe ser actualizable
export class UpdateBookDto extends PartialType(OmitType(CreateBookDto, ['isbn'] as const)) {
  @ApiProperty({ 
    description: 'Título del libro (opcional para actualización)', 
    example: 'Matar a un ruiseñor',
    required: false 
  })
  titulo?: string;

  @ApiProperty({ 
    description: 'Autor del libro (opcional para actualización)', 
    example: 'Harper Lee',
    required: false 
  })
  autor?: string;

  @ApiProperty({ 
    description: 'Año de publicación (opcional para actualización)', 
    example: 1960,
    required: false 
  })
  año_publicacion?: number;

  @ApiProperty({ 
    description: 'Editorial (opcional para actualización)', 
    example: 'HarperCollins',
    required: false 
  })
  editorial?: string;

  @ApiProperty({ 
    description: 'Ejemplares disponibles (opcional para actualización)', 
    example: 4,
    required: false 
  })
  ejemplares_disponibles?: number;

  @ApiProperty({ 
    description: 'Fecha de adquisición (opcional para actualización)', 
    example: '2023-12-03T05:00:00.845Z',
    required: false 
  })
  fecha_adquisicion?: string;

  @ApiProperty({ 
    description: 'Género (opcional para actualización)', 
    example: 'Drama social',
    required: false 
  })
  genero?: string;

  @ApiProperty({ 
    description: 'Número de páginas (opcional para actualización)', 
    example: 281,
    required: false 
  })
  numero_paginas?: number;

  @ApiProperty({ 
    description: 'Estado de préstamo (opcional para actualización)', 
    example: false,
    required: false 
  })
  prestado?: boolean;
}