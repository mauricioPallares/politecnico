# Actividad Universitaria: Carga de CSV a Firebase Firestore con NestJS

Este proyecto corresponde a la actividad sumativa de la unidad 4 :

> "Lea un archivo CSV cargado en la plataforma, tome los campos que existen dentro de dicho archivo para luego cargarlos al Firebase; adicionalmente, una vez cargados los archivos, el usuario puede buscar un registro de la base de datos por medio del programa, puede editar datos y eliminar registros a través del programa creado." 

La solución implementa una API REST con NestJS que:
1. Permite cargar un archivo CSV con registros de libros.
2. Almacena cada registro en Firebase Firestore (usando el ISBN como ID del documento).
3. Expone endpoints para listar, buscar, editar y eliminar libros.
4. Provee documentación interactiva (Swagger) para facilitar pruebas y validación.

## 🚀 Características Principales

- ✅ Carga de un archivo **CSV** y persistencia de sus registros en **Firebase Firestore**
- ✅ **CRUD completo** sobre los registros cargados (libros)
- ✅ **Búsqueda textual** (título, autor, género, editorial, ISBN)
- ✅ **Filtros** por autor, género, disponibilidad (prestado / no prestado)
- ✅ **Edición y eliminación** de registros individuales
- ✅ **Documentación Swagger** adaptada al enunciado de la actividad
- ✅ **Validación de datos** (tipos, requeridos, formatos y rangos)
- ✅ **Reporte detallado** post-carga (éxitos, fallos, tasa de error)
- ✅ Manejo de errores claro y mensajes comprensibles

## 🛠️ Tecnologías Utilizadas

- **NestJS** - Framework de Node.js
- **TypeScript** - Lenguaje de programación
- **Firebase Firestore** - Base de datos NoSQL
- **Swagger/OpenAPI** - Documentación de API
- **class-validator** - Validación de DTOs
- **class-transformer** - Transformación de datos
- **Multer** - Manejo de archivos CSV

## 📋 Prerrequisitos

- Node.js (v16 o superior)
- npm o yarn
- Cuenta de Firebase con un proyecto configurado

## ⚙️ Configuración de Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Habilita Firestore Database
4. Ve a "Project Settings" > "Service Accounts"
5. Genera una nueva clave privada (descarga el archivo JSON)
6. Copia las credenciales al archivo `.env`

## 🚀 Instalación y Configuración

```bash
# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
```

### Configurar variables de entorno

Edita el archivo `.env` con tus credenciales de Firebase:

```bash
# Puerto de la aplicación
PORT=3000

# Firebase Configuration
FIREBASE_PROJECT_ID=tu-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nTu-Clave-Privada-Aqui\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=tu-service-account@tu-proyecto.iam.gserviceaccount.com

# Environment
NODE_ENV=development
```

## 🏃‍♂️ Ejecutar la Aplicación

```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

La aplicación estará disponible en:
- **API**: `http://localhost:3000`
- **Swagger UI**: `http://localhost:3000/api`

## 📚 Documentación de la API (Swagger)

### Swagger UI
La documentación interactiva de la API está disponible en `http://localhost:3000/api` una vez que la aplicación esté ejecutándose. Swagger UI proporciona:

- 📋 **Documentación completa** de todos los endpoints
- 🧪 **Interfaz de pruebas** para probar los endpoints directamente
- 📝 **Esquemas de datos** detallados con ejemplos
- 🔍 **Validaciones** y tipos de respuesta esperados

### Endpoints Disponibles (Libros)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST   | `/books` | Crear un nuevo libro |
| POST   | `/books/upload-csv` | Cargar libros desde archivo CSV |
| GET    | `/books` | Obtener todos los libros |
| GET    | `/books?search=term` | Buscar libros por título, autor, etc. |
| GET    | `/books/available` | Obtener libros disponibles (no prestados) |
| GET    | `/books/borrowed` | Obtener libros prestados |
| GET    | `/books/genre/:genre` | Obtener libros por género |
| GET    | `/books/author/:author` | Obtener libros por autor |
| GET    | `/books/:isbn` | Obtener libro por ISBN |
| PATCH  | `/books/:isbn` | Actualizar libro |
| DELETE | `/books/:isbn` | Eliminar libro |

### Ejemplos de Uso

#### 1. Cargar (crear) un libro manualmente
```bash
curl -X POST http://localhost:3000/books \
  -H "Content-Type: application/json" \
  -d '{
    "titulo": "Matar a un ruiseñor",
    "autor": "Harper Lee",
    "año_publicacion": 1960,
    "editorial": "HarperCollins", 
    "ejemplares_disponibles": 4,
    "fecha_adquisicion": "2023-12-03T05:00:00.845Z",
    "genero": "Drama social",
    "isbn": "978-0-06-112008-4",
    "numero_paginas": 281,
    "prestado": false
  }'
```

#### 2. Cargar múltiples libros desde un archivo CSV
```bash
curl -X POST http://localhost:3000/books/upload-csv \
  -H "Content-Type: multipart/form-data" \
  -F "file=@libros.csv"
```

#### 3. Buscar libros
```bash
curl http://localhost:3000/books?search=Harper
```

#### 4. Obtener libros disponibles
```bash
curl http://localhost:3000/books/available
```

#### 5. Obtener libros por género
```bash
curl http://localhost:3000/books/genre/Drama%20social
```

## 🧱 Modelo de Datos

### CreateBookDto
```typescript
{
  titulo: string;                    // Requerido
  autor: string;                     // Requerido
  año_publicacion: number;           // Requerido, > 0
  editorial: string;                 // Requerido
  ejemplares_disponibles: number;    // Requerido, >= 0
  fecha_adquisicion: string;         // Requerido, formato ISO date
  genero: string;                    // Requerido
  isbn: string;                      // Requerido, único
  numero_paginas: number;            // Requerido, > 0
  prestado: boolean;                 // Requerido
}
```

### Book Response
```typescript
{
  isbn: string;                      // ID del documento
  titulo: string;
  autor: string;
  año_publicacion: number;
  editorial: string;
  ejemplares_disponibles: number;
  fecha_adquisicion: string;
  genero: string;
  numero_paginas: number;
  prestado: boolean;
  createdAt: string;
  updatedAt: string;
}
```

### Formato CSV para Libros
```csv
titulo,autor,año_publicacion,editorial,ejemplares_disponibles,fecha_adquisicion,genero,isbn,numero_paginas,prestado
"Matar a un ruiseñor","Harper Lee",1960,"HarperCollins",4,"2023-12-03T05:00:00.845Z","Drama social","978-0-06-112008-4",281,false
```

## 🏗️ Estructura del Proyecto

```
src/
├── firebase/
│   ├── firebase.module.ts
│   └── firebase.service.ts
├── users/
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── interfaces/
│   │   └── user.interface.ts
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── users.service.ts
├── books/
│   ├── dto/
│   │   ├── create-book.dto.ts
│   │   └── update-book.dto.ts
│   ├── interfaces/
│   │   └── book.interface.ts
│   ├── books.controller.ts
│   ├── books.module.ts
│   └── books.service.ts
├── app.controller.ts
├── app.module.ts
├── app.service.ts
└── main.ts
```



## ✅ Resumen 

| Requisito  | Implementación |
|-------------------------|----------------|
| Leer archivo CSV cargado | Endpoint POST `/books/upload-csv` con parsing y validación fila a fila |
| Tomar campos del archivo | Mapeo automático a `CreateBookDto` (transformCsvRowToCreateBookDto) |
| Cargar registros a Firebase | Firestore via `FirebaseService` usando ISBN como ID |
| Buscar registros | GET `/books?search=term` (búsqueda por múltiples campos) |
| Editar registros | PATCH `/books/:isbn` |
| Eliminar registros | DELETE `/books/:isbn` |
| Retroalimentación de carga | Resumen: total, success, failed, errorRate + detalle de errores |

