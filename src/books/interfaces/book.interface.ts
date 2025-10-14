export interface Book {
  isbn: string; // ID del documento en Firestore
  titulo: string;
  autor: string;
  año_publicacion: number;
  editorial: string;
  ejemplares_disponibles: number;
  fecha_adquisicion: string; // ISO date string
  genero: string;
  numero_paginas: number;
  prestado: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CsvRow {
  titulo?: string;
  autor?: string;
  año_publicacion?: string;
  editorial?: string;
  ejemplares_disponibles?: string;
  fecha_adquisicion?: string;
  genero?: string;
  isbn?: string;
  numero_paginas?: string;
  prestado?: string;
}