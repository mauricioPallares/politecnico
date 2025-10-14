# NestJS CRUD API con Firebase Firestore

Una API REST completa construida con NestJS y Firebase Firestore que implementa operaciones CRUD (Create, Read, Update, Delete) para la gestión de usuarios.

## 🚀 Características

- ✅ **CRUD completo** para usuarios y libros
- ✅ **Carga masiva de libros** desde archivos CSV
- ✅ **Documentación Swagger** interactiva y completa
- ✅ **Validación de datos** con class-validator  
- ✅ **Integración con Firestore** de Firebase
- ✅ **Arquitectura modular** siguiendo los principios de NestJS
- ✅ **Manejo de errores** centralizado
- ✅ **Búsqueda avanzada** de usuarios y libros
- ✅ **Validación de emails únicos** y ISBNs únicos
- ✅ **Filtros por género, autor, disponibilidad** de libros

## 🛠️ Tecnologías utilizadas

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

## 🚀 Instalación y configuración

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

## 🏃‍♂️ Ejecutar la aplicación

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

## 📚 Documentación de la API

### Swagger UI
La documentación interactiva de la API está disponible en `http://localhost:3000/api` una vez que la aplicación esté ejecutándose. Swagger UI proporciona:

- 📋 **Documentación completa** de todos los endpoints
- 🧪 **Interfaz de pruebas** para probar los endpoints directamente
- 📝 **Esquemas de datos** detallados con ejemplos
- 🔍 **Validaciones** y tipos de respuesta esperados

### Endpoints disponibles

#### Usuarios

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| POST   | `/users` | Crear un nuevo usuario |
| GET    | `/users` | Obtener todos los usuarios |
| GET    | `/users?search=term` | Buscar usuarios |
| GET    | `/users/:id` | Obtener usuario por ID |
| GET    | `/users/email/:email` | Obtener usuario por email |
| PATCH  | `/users/:id` | Actualizar usuario |
| DELETE | `/users/:id` | Eliminar usuario |

#### Libros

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

### Ejemplos de uso

#### Crear usuario
```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan",
    "lastName": "Pérez", 
    "email": "juan@ejemplo.com",
    "phone": "+1234567890",
    "birthDate": "1990-01-15"
  }'
```

#### Obtener todos los usuarios
```bash
curl http://localhost:3000/users
```

#### Buscar usuarios
```bash
curl http://localhost:3000/users?search=juan
```

#### Actualizar usuario
```bash
curl -X PATCH http://localhost:3000/users/{user-id} \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Juan Carlos"
  }'
```

#### Crear libro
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

#### Cargar libros desde CSV
```bash
curl -X POST http://localhost:3000/books/upload-csv \
  -H "Content-Type: multipart/form-data" \
  -F "file=@libros.csv"
```

#### Buscar libros
```bash
curl http://localhost:3000/books?search=Harper
```

#### Obtener libros disponibles
```bash
curl http://localhost:3000/books/available
```

#### Obtener libros por género
```bash
curl http://localhost:3000/books/genre/Drama%20social
```

### Modelo de datos

#### CreateUserDto
```typescript
{
  firstName: string;        // Requerido
  lastName: string;         // Requerido  
  email: string;           // Requerido, debe ser email válido
  phone?: string;          // Opcional
  birthDate?: string;      // Opcional, formato ISO date
}
```

#### User Response
```typescript
{
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  birthDate?: string;
  createdAt: string;
  updatedAt: string;
}
```

#### CreateBookDto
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

#### Book Response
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

#### Formato CSV para libros
```csv
titulo,autor,año_publicacion,editorial,ejemplares_disponibles,fecha_adquisicion,genero,isbn,numero_paginas,prestado
"Matar a un ruiseñor","Harper Lee",1960,"HarperCollins",4,"2023-12-03T05:00:00.845Z","Drama social","978-0-06-112008-4",281,false
```

## 🏗️ Estructura del proyecto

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

## 🔍 Testing

```bash
# Tests unitarios
npm run test

# Tests e2e  
npm run test:e2e

# Cobertura de tests
npm run test:cov
```

## 🛡️ Validaciones y errores

La API incluye validaciones automáticas y manejo de errores:

- **400 Bad Request**: Datos de entrada inválidos
- **404 Not Found**: Usuario no encontrado
- **409 Conflict**: Email duplicado
- **500 Internal Server Error**: Error del servidor

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

---

⭐ ¡Dale una estrella al proyecto si te resultó útil!
