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
    summary: 'Crear libro individual', 
    description: 'Crea un nuevo libro en Firestore. El ISBN actúa como identificador único (ID del documento).' 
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
    summary: 'Carga masiva desde CSV', 
    description: 'Lee un archivo CSV subido, toma sus campos válidos, crea los libros en Firestore (ISBN como ID) y devuelve un reporte (total, éxitos, fallos, tasa de error).' 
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
    summary: 'Listar / buscar libros', 
    description: 'Lista todos los libros o permite buscar por título, autor, género, editorial o ISBN usando el parámetro ?search.' 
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
    summary: 'Filtrar libros disponibles', 
    description: 'Lista los libros que no están prestados (prestado = false).' 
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
    summary: 'Filtrar libros prestados', 
    description: 'Lista los libros que actualmente están prestados (prestado = true).' 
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
    summary: 'Filtrar por género', 
    description: 'Retorna los libros pertenecientes a un género específico.' 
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
    summary: 'Filtrar por autor', 
    description: 'Retorna los libros de un autor específico.' 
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
    summary: 'Consultar libro por ISBN', 
    description: 'Obtiene un libro específico usando su ISBN (ID del documento).' 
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
    summary: 'Editar libro', 
    description: 'Edita los campos de un libro existente. El ISBN no se puede modificar.' 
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
    description: 'Elimina un libro existente identificado por su ISBN.' 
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