import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiConsumes,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { Book } from './interfaces/book.interface';

@ApiTags('books')
@Controller('books')
@UsePipes(new ValidationPipe({ 
  whitelist: true, 
  forbidNonWhitelisted: true, 
  transform: true 
}))
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear un nuevo libro', 
    description: 'Crea un nuevo libro en la base de datos. El ISBN debe ser único.' 
  })
  @ApiCreatedResponse({ 
    description: 'Libro creado exitosamente',
    type: CreateBookDto 
  })
  @ApiConflictResponse({ 
    description: 'Ya existe un libro con este ISBN' 
  })
  @ApiBadRequestResponse({ 
    description: 'Datos de entrada inválidos' 
  })
  async create(@Body() createBookDto: CreateBookDto): Promise<Book> {
    return await this.booksService.create(createBookDto);
  }

  @Post('upload-csv')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ 
    summary: 'Cargar libros desde archivo CSV', 
    description: 'Permite cargar múltiples libros desde un archivo CSV. Retorna un reporte detallado del proceso.' 
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Archivo CSV con los datos de los libros'
        }
      }
    }
  })
  @ApiCreatedResponse({ 
    description: 'CSV procesado exitosamente',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string' },
        summary: {
          type: 'object',
          properties: {
            totalProcessed: { type: 'number' },
            successful: { type: 'number' },
            errors: { type: 'number' }
          }
        },
        books: { type: 'array', items: { type: 'object' } },
        errors: { type: 'array', items: { type: 'object' } }
      }
    }
  })
  @ApiBadRequestResponse({ 
    description: 'Archivo no válido o no proporcionado' 
  })
  async uploadCsv(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    if (file.mimetype !== 'text/csv' && !file.originalname.endsWith('.csv')) {
      throw new BadRequestException('File must be a CSV');
    }

    const result = await this.booksService.uploadCsvAndCreateBooks(file);

    console.log(result);
    
    return {
      message: 'CSV processing completed',
      summary: {
        totalProcessed: result.total,
        successful: result.success,
        failed: result.failed,
        errorRate: result.total ? Number((result.failed / result.total).toFixed(3)) : 0,
      },
      books: result.books,
      errors: result.errors,
    };
  }

  @Get()
  @ApiOperation({ 
    summary: 'Obtener todos los libros', 
    description: 'Retorna una lista de todos los libros. Opcionalmente permite búsqueda por término.' 
  })
  @ApiQuery({ 
    name: 'search', 
    required: false, 
    description: 'Término de búsqueda para filtrar por título, autor, género, editorial o ISBN',
    type: String
  })
  @ApiOkResponse({ 
    description: 'Lista de libros obtenida exitosamente',
    type: [CreateBookDto] 
  })
  async findAll(@Query('search') searchTerm?: string): Promise<Book[]> {
    if (searchTerm) {
      return await this.booksService.searchBooks(searchTerm);
    }
    return await this.booksService.findAll();
  }

  @Get('available')
  @ApiOperation({ 
    summary: 'Obtener libros disponibles', 
    description: 'Retorna todos los libros que no están prestados actualmente.' 
  })
  @ApiOkResponse({ 
    description: 'Lista de libros disponibles',
    type: [CreateBookDto] 
  })
  async findAvailable(): Promise<Book[]> {
    return await this.booksService.findAvailableBooks();
  }

  @Get('borrowed')
  @ApiOperation({ 
    summary: 'Obtener libros prestados', 
    description: 'Retorna todos los libros que están prestados actualmente.' 
  })
  @ApiOkResponse({ 
    description: 'Lista de libros prestados',
    type: [CreateBookDto] 
  })
  async findBorrowed(): Promise<Book[]> {
    return await this.booksService.findBorrowedBooks();
  }

  @Get('genre/:genre')
  @ApiOperation({ 
    summary: 'Obtener libros por género', 
    description: 'Retorna todos los libros de un género específico.' 
  })
  @ApiParam({ 
    name: 'genre', 
    description: 'Género de los libros a buscar',
    example: 'Drama social'
  })
  @ApiOkResponse({ 
    description: 'Lista de libros del género especificado',
    type: [CreateBookDto] 
  })
  async findByGenre(@Param('genre') genre: string): Promise<Book[]> {
    return await this.booksService.findByGenero(genre);
  }

  @Get('author/:author')
  @ApiOperation({ 
    summary: 'Obtener libros por autor', 
    description: 'Retorna todos los libros de un autor específico.' 
  })
  @ApiParam({ 
    name: 'author', 
    description: 'Nombre del autor de los libros a buscar',
    example: 'Harper Lee'
  })
  @ApiOkResponse({ 
    description: 'Lista de libros del autor especificado',
    type: [CreateBookDto] 
  })
  async findByAuthor(@Param('author') author: string): Promise<Book[]> {
    return await this.booksService.findByAutor(author);
  }

  @Get(':isbn')
  @ApiOperation({ 
    summary: 'Obtener libro por ISBN', 
    description: 'Retorna un libro específico utilizando su ISBN como identificador.' 
  })
  @ApiParam({ 
    name: 'isbn', 
    description: 'ISBN del libro a buscar',
    example: '978-0-06-112008-4'
  })
  @ApiOkResponse({ 
    description: 'Libro encontrado exitosamente',
    type: CreateBookDto 
  })
  @ApiNotFoundResponse({ 
    description: 'Libro con el ISBN especificado no encontrado' 
  })
  async findOne(@Param('isbn') isbn: string): Promise<Book> {
    return await this.booksService.findOne(isbn);
  }

  @Patch(':isbn')
  @ApiOperation({ 
    summary: 'Actualizar libro', 
    description: 'Actualiza los datos de un libro existente. No se puede cambiar el ISBN.' 
  })
  @ApiParam({ 
    name: 'isbn', 
    description: 'ISBN del libro a actualizar',
    example: '978-0-06-112008-4'
  })
  @ApiOkResponse({ 
    description: 'Libro actualizado exitosamente',
    type: CreateBookDto 
  })
  @ApiNotFoundResponse({ 
    description: 'Libro con el ISBN especificado no encontrado' 
  })
  @ApiBadRequestResponse({ 
    description: 'Datos de entrada inválidos' 
  })
  async update(
    @Param('isbn') isbn: string,
    @Body() updateBookDto: UpdateBookDto,
  ): Promise<Book> {
    return await this.booksService.update(isbn, updateBookDto);
  }

  @Delete(':isbn')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ 
    summary: 'Eliminar libro', 
    description: 'Elimina un libro de la base de datos utilizando su ISBN.' 
  })
  @ApiParam({ 
    name: 'isbn', 
    description: 'ISBN del libro a eliminar',
    example: '978-0-06-112008-4'
  })
  @ApiOkResponse({ 
    description: 'Libro eliminado exitosamente' 
  })
  @ApiNotFoundResponse({ 
    description: 'Libro con el ISBN especificado no encontrado' 
  })
  async remove(@Param('isbn') isbn: string): Promise<void> {
    return await this.booksService.remove(isbn);
  }
}