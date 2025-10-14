import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book, CsvRow } from './interfaces/book.interface';
import { Readable } from 'stream';
import csv from 'csv-parser';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';

@Injectable()
export class BooksService {
  private readonly collectionName = 'libros';

  constructor(private readonly firebaseService: FirebaseService) {}

  async create(createBookDto: CreateBookDto): Promise<Book> {
    try {
      // Verificar si el libro con este ISBN ya existe
      const existingBook = await this.findByIsbn(createBookDto.isbn);
      if (existingBook) {
        throw new ConflictException(`Book with ISBN ${createBookDto.isbn} already exists`);
      }

      const bookData = {
        ...createBookDto,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Usar el ISBN como ID del documento
      await this.firebaseService.createDocument(
        this.collectionName,
        bookData,
        createBookDto.isbn,
      );

      return bookData;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to create book: ${error.message}`);
    }
  }

  async uploadCsvAndCreateBooks(file: Express.Multer.File): Promise<{
    success: number;
    failed: number;
    total: number;
    errors: Array<{ row: number; error: string; book?: { titulo: string} }>;
    books: Book[];
  }> {
    const results: Book[] = [];
    const errors: Array<{ row: number; error: string; book?: { titulo: string } }> = [];
    const rowPromises: Promise<void>[] = [];
    let rowCount = 0;

    return new Promise((resolve, reject) => {
      const stream = Readable.from(file.buffer);

      stream
        .pipe(csv())
        .on('data', (data: CsvRow) => {
          rowCount++;
          const currentRow = rowCount; // capturar índice

          const rowPromise = (async () => {
            try {
              const bookDto = this.transformCsvRowToCreateBookDto(data);

              const validationErrors = await validate(
                plainToClass(CreateBookDto, bookDto),
              );
              if (validationErrors.length > 0) {
                const errorMessages = validationErrors
                  .map((error) =>
                    Object.values(error.constraints || {}).join(', '),
                  )
                  .join('; ');
                errors.push({
                  row: currentRow,
                  error: `Validation failed: ${errorMessages}`,
                  book: { titulo: bookDto.titulo },
                });
                return;
              }

              // Intentar crear libro
              const book = await this.create(bookDto);
              results.push(book);
            } catch (error: any) {
              // Limitar datos expuestos en error a solo titulo e isbn
              const limitedData = {
                titulo: (data?.titulo || '').trim()
              };
              errors.push({
                row: currentRow,
                error: error.message || 'Unknown error',
                book: limitedData,
              });
            }
          })();

          rowPromises.push(rowPromise);
        })
        .on('end', async () => {
          try {
            await Promise.allSettled(rowPromises);
            resolve({
              success: results.length,
              failed: errors.length,
              total: rowCount,
              errors,
              books: results,
            });
          } catch (aggError: any) {
            reject(
              new BadRequestException(
                `Error finalizing CSV processing: ${aggError.message}`,
              ),
            );
          }
        })
        .on('error', (error) => {
          reject(
            new BadRequestException(
              `Error processing CSV stream: ${error.message}`,
            ),
          );
        });
    });
  }

  private transformCsvRowToCreateBookDto(csvRow: CsvRow): CreateBookDto {
    return {
      titulo: csvRow.titulo?.trim() || '',
      autor: csvRow.autor?.trim() || '',
      año_publicacion: parseInt(csvRow.año_publicacion || '0'),
      editorial: csvRow.editorial?.trim() || '',
      ejemplares_disponibles: parseInt(csvRow.ejemplares_disponibles || '0'),
      fecha_adquisicion: this.parseDate(csvRow.fecha_adquisicion),
      genero: csvRow.genero?.trim() || '',
      isbn: csvRow.isbn?.trim() || '',
      numero_paginas: parseInt(csvRow.numero_paginas || '0'),
      prestado: this.parseBoolean(csvRow.prestado),
    };
  }

  private parseDate(dateString?: string): string {
    if (!dateString) return new Date().toISOString();
    
    try {
      // Intentar parsear diferentes formatos de fecha
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        // Si no se puede parsear, usar fecha actual
        return new Date().toISOString();
      }
      return date.toISOString();
    } catch (error) {
      return new Date().toISOString();
    }
  }

  private parseBoolean(booleanString?: string): boolean {
    if (!booleanString) return false;
    
    const normalized = booleanString.toLowerCase().trim();
    return normalized === 'true' || normalized === '1' || normalized === 'sí' || normalized === 'si';
  }

  async findAll(): Promise<Book[]> {
    try {
      return await this.firebaseService.getAllDocuments(this.collectionName);
    } catch (error) {
      throw new Error(`Failed to fetch books: ${error.message}`);
    }
  }

  async findByIsbn(isbn: string): Promise<Book | null> {
    try {
      const book = await this.firebaseService.getDocument(this.collectionName, isbn);
      return book;
    } catch (error) {
      throw new Error(`Failed to fetch book by ISBN: ${error.message}`);
    }
  }

  async findOne(isbn: string): Promise<Book> {
    try {
      const book = await this.findByIsbn(isbn);
      
      if (!book) {
        throw new NotFoundException(`Book with ISBN ${isbn} not found`);
      }

      return book;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to fetch book: ${error.message}`);
    }
  }

  async update(isbn: string, updateBookDto: UpdateBookDto): Promise<Book> {
    try {
      // Verificar que el libro existe
      await this.findOne(isbn);

      const updateData = {
        ...updateBookDto,
        updatedAt: new Date().toISOString(),
      };

      await this.firebaseService.updateDocument(
        this.collectionName,
        isbn,
        updateData,
      );

      // Retornar el libro actualizado
      return await this.findOne(isbn);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to update book: ${error.message}`);
    }
  }

  async remove(isbn: string): Promise<void> {
    try {
      // Verificar que el libro existe antes de eliminarlo
      await this.findOne(isbn);

      await this.firebaseService.deleteDocument(this.collectionName, isbn);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Failed to delete book: ${error.message}`);
    }
  }

  async searchBooks(searchTerm: string): Promise<Book[]> {
    try {
      const allBooks = await this.findAll();
      
      const searchTermLower = searchTerm.toLowerCase();
      
      return allBooks.filter(book => 
        book.titulo.toLowerCase().includes(searchTermLower) ||
        book.autor.toLowerCase().includes(searchTermLower) ||
        book.editorial.toLowerCase().includes(searchTermLower) ||
        book.genero.toLowerCase().includes(searchTermLower) ||
        book.isbn.toLowerCase().includes(searchTermLower)
      );
    } catch (error) {
      throw new Error(`Failed to search books: ${error.message}`);
    }
  }

  async findByGenero(genero: string): Promise<Book[]> {
    try {
      return await this.firebaseService.queryDocuments(
        this.collectionName,
        'genero',
        '==',
        genero,
      );
    } catch (error) {
      throw new Error(`Failed to find books by genre: ${error.message}`);
    }
  }

  async findByAutor(autor: string): Promise<Book[]> {
    try {
      return await this.firebaseService.queryDocuments(
        this.collectionName,
        'autor',
        '==',
        autor,
      );
    } catch (error) {
      throw new Error(`Failed to find books by author: ${error.message}`);
    }
  }

  async findAvailableBooks(): Promise<Book[]> {
    try {
      return await this.firebaseService.queryDocuments(
        this.collectionName,
        'prestado',
        '==',
        false,
      );
    } catch (error) {
      throw new Error(`Failed to find available books: ${error.message}`);
    }
  }

  async findBorrowedBooks(): Promise<Book[]> {
    try {
      return await this.firebaseService.queryDocuments(
        this.collectionName,
        'prestado',
        '==',
        true,
      );
    } catch (error) {
      throw new Error(`Failed to find borrowed books: ${error.message}`);
    }
  }
}