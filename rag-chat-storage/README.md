# RAG Chat Storage Microservice

A production-ready NestJS microservice for storing and managing chat histories from RAG (Retrieval-Augmented Generation) chatbot systems. Built with enterprise-grade architecture, security best practices, and scalability in mind.

## 🚀 Features

- **Session Management**: Create, read, update, and delete chat sessions
- **Message Storage**: Store chat messages with RAG context (retrieved documents, metadata)
- **Advanced Filtering**: Search, pagination, and filtering by user, favorite status
- **API Key Authentication**: Secure endpoints with custom API key guard
- **Rate Limiting**: Protect against abuse with configurable rate limits
- **Health Checks**: Monitor application, database, memory, and disk health
- **Comprehensive Logging**: Winston-based logging with request/response tracking
- **Swagger Documentation**: Interactive API documentation
- **Docker Support**: Complete Docker Compose setup for easy deployment
- **Database Optimization**: Indexes on frequently queried fields
- **Soft Delete**: Sessions can be recovered after deletion
- **Production-Ready**: Global exception handling, validation, security headers

## 🏗️ Technology Stack

- **Framework**: NestJS 10.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 16 with TypeORM
- **Authentication**: Custom API Key Guard
- **Rate Limiting**: @nestjs/throttler
- **Documentation**: Swagger/OpenAPI
- **Logging**: Winston
- **Validation**: class-validator, class-transformer
- **Security**: Helmet, CORS
- **Testing**: Jest
- **Containerization**: Docker, Docker Compose

## 📋 Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher
- PostgreSQL 16.x (or use Docker)
- Docker & Docker Compose (optional, for containerized setup)

## 🛠️ Installation & Setup

### Option 1: Docker Setup (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd rag-chat-storage
```

2. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start services with Docker Compose**
```bash
docker-compose up -d
```

This will start:
- **NestJS API** on http://localhost:3000
- **PostgreSQL** on localhost:5432
- **Adminer** (DB UI) on http://localhost:8080

4. **Access the application**
- API: http://localhost:3000
- Swagger Docs: http://localhost:3000/api-docs
- Health Check: http://localhost:3000/health
- Database UI: http://localhost:8080 (server: postgres, user: postgres, password: postgres)

### Option 2: Local Development Setup

1. **Install dependencies**
```bash
npm install
```

2. **Configure environment variables**
```bash
cp .env.example .env
# Update DATABASE_HOST, DATABASE_PORT, etc.
```

3. **Start PostgreSQL** (if not using Docker)
```bash
# Using Docker for PostgreSQL only
docker run -d \
  --name rag-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=rag_chat_storage \
  -p 5432:5432 \
  postgres:16-alpine
```

4. **Run the application**
```bash
# Development mode with hot reload
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 📚 API Endpoints

### Sessions

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions` | Create new chat session |
| GET | `/api/sessions` | List all sessions (with pagination) |
| GET | `/api/sessions/:id` | Get session details |
| PATCH | `/api/sessions/:id` | Update session (rename, toggle favorite) |
| DELETE | `/api/sessions/:id` | Delete session and messages |

### Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sessions/:sessionId/messages` | Add message to session |
| GET | `/api/sessions/:sessionId/messages` | Get message history (paginated) |

### System

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check (public) |
| GET | `/api-docs` | Swagger documentation |

## 🔐 Authentication

All API endpoints (except `/health` and `/api-docs`) require API key authentication.

**Add the header to every request:**
```
x-api-key: your-api-key-here
```

Configure your API key in `.env`:
```env
API_KEY=your-secure-api-key-change-in-production
```

## 📝 API Usage Examples

### Create a Session
```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "userId": "user-123",
    "title": "My RAG Chat Session"
  }'
```

### Add a Message
```bash
curl -X POST http://localhost:3000/api/sessions/{sessionId}/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "sender": "user",
    "content": "What is the meaning of life?",
    "context": {
      "documents": ["doc1", "doc2"],
      "scores": [0.95, 0.87]
    }
  }'
```

### Get Sessions with Filters
```bash
# Get all sessions for a user
curl -X GET "http://localhost:3000/api/sessions?userId=user-123&page=1&limit=10" \
  -H "x-api-key: dev-api-key-12345"

# Get favorite sessions
curl -X GET "http://localhost:3000/api/sessions?isFavorite=true" \
  -H "x-api-key: dev-api-key-12345"

# Search sessions by title
curl -X GET "http://localhost:3000/api/sessions?search=chat" \
  -H "x-api-key: dev-api-key-12345"
```

### Get Messages from a Session
```bash
curl -X GET "http://localhost:3000/api/sessions/{sessionId}/messages?page=1&limit=50" \
  -H "x-api-key: dev-api-key-12345"
```

## 🌲 Project Structure

```
src/
├── modules/
│   ├── sessions/              # Chat session management
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── sessions.controller.ts
│   │   ├── sessions.service.ts
│   │   ├── sessions.service.spec.ts
│   │   └── sessions.module.ts
│   ├── messages/              # Chat message handling
│   │   ├── dto/
│   │   ├── messages.controller.ts
│   │   ├── messages.service.ts
│   │   ├── messages.service.spec.ts
│   │   └── messages.module.ts
│   └── health/                # Health check endpoints
│       ├── health.controller.ts
│       └── health.module.ts
├── common/
│   ├── filters/               # Global exception filters
│   │   └── http-exception.filter.ts
│   ├── interceptors/          # Logging, transform interceptors
│   │   ├── logging.interceptor.ts
│   │   └── transform.interceptor.ts
│   ├── guards/                # Authentication guards
│   │   └── api-key.guard.ts
│   └── decorators/            # Custom decorators
│       └── public.decorator.ts
├── config/                    # Configuration management
│   ├── app.config.ts
│   └── database.config.ts
├── database/
│   └── entities/              # TypeORM entities
│       ├── chat-session.entity.ts
│       ├── chat-message.entity.ts
│       └── index.ts
├── app.module.ts              # Root application module
└── main.ts                    # Application bootstrap
```

## 🗄️ Database Schema

### ChatSession
- `id`: UUID (Primary Key)
- `userId`: String (Indexed)
- `title`: String (255)
- `isFavorite`: Boolean
- `createdAt`: Timestamp (Indexed)
- `updatedAt`: Timestamp
- `deletedAt`: Timestamp (Soft Delete)

### ChatMessage
- `id`: UUID (Primary Key)
- `sessionId`: UUID (Foreign Key, Indexed)
- `sender`: Enum (user/assistant)
- `content`: Text
- `context`: JSONB (RAG metadata)
- `timestamp`: Timestamp (Indexed)

**Indexes:**
- `(userId, createdAt)` - Fast session retrieval per user
- `(userId, isFavorite)` - Filter favorite sessions
- `(sessionId, timestamp)` - Efficient message ordering

## 🧪 Testing

```bash
# Unit tests
npm run test

# Test coverage
npm run test:cov

# E2E tests
npm run test:e2e

# Watch mode
npm run test:watch
```

## 📊 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/production) | `development` |
| `PORT` | Application port | `3000` |
| `API_KEY` | API key for authentication | Required |
| `DATABASE_HOST` | PostgreSQL host | `localhost` |
| `DATABASE_PORT` | PostgreSQL port | `5432` |
| `DATABASE_USER` | PostgreSQL username | `postgres` |
| `DATABASE_PASSWORD` | PostgreSQL password | Required |
| `DATABASE_NAME` | Database name | `rag_chat_storage` |
| `RATE_LIMIT_TTL` | Rate limit window (seconds) | `60` |
| `RATE_LIMIT_MAX` | Max requests per window | `100` |
| `LOG_LEVEL` | Logging level | `info` |
| `CORS_ORIGINS` | Allowed CORS origins (comma-separated) | `http://localhost:3000` |

## 🔒 Security Features

- **API Key Authentication**: Custom guard protecting all endpoints
- **Rate Limiting**: Configurable throttling to prevent abuse
- **Helmet**: Security headers (XSS, MIME sniffing, etc.)
- **CORS**: Configurable cross-origin resource sharing
- **Input Validation**: DTOs with class-validator
- **SQL Injection Prevention**: TypeORM parameterized queries
- **Soft Delete**: Data recovery capability
- **Error Handling**: No sensitive data in error responses

## 📈 Performance Optimizations

- **Database Indexes**: On frequently queried columns
- **Connection Pooling**: TypeORM automatic pooling
- **Pagination**: Offset-based pagination for large datasets
- **Query Optimization**: Eager/lazy loading strategies
- **Caching Ready**: Architecture supports Redis integration

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Restart specific service
docker-compose restart app

# Rebuild after code changes
docker-compose up -d --build

# Remove volumes (careful: deletes data)
docker-compose down -v
```

## 🏥 Health Check

The `/health` endpoint checks:
- Database connectivity
- Memory usage (heap & RSS)
- Disk storage

```bash
curl http://localhost:3000/health
```

Response:
```json
{
  "status": "ok",
  "info": {
    "database": { "status": "up" },
    "memory_heap": { "status": "up" },
    "memory_rss": { "status": "up" },
    "storage": { "status": "up" }
  }
}
```

## 🔧 Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running: `docker ps`
- Check connection settings in `.env`
- Test connection: `psql -h localhost -U postgres -d rag_chat_storage`

### Port Already in Use
- Change `PORT` in `.env`
- Stop conflicting services: `lsof -ti:3000 | xargs kill -9` (Unix)

### Docker Issues
- Remove all containers: `docker-compose down`
- Clear volumes: `docker-compose down -v`
- Rebuild images: `docker-compose build --no-cache`

## 🚀 Production Deployment

1. **Set secure API key**
```env
API_KEY=use-a-strong-random-key-here
```

2. **Configure production database**
```env
DATABASE_HOST=your-prod-db-host
DATABASE_PASSWORD=strong-password
```

3. **Update CORS origins**
```env
CORS_ORIGINS=https://yourdomain.com,https://api.yourdomain.com
```

4. **Use environment-based configuration**
```env
NODE_ENV=production
LOG_LEVEL=warn
```

5. **Deploy with Docker**
```bash
docker-compose -f docker-compose.yml up -d
```

## 📄 License

MIT License - feel free to use this project for your applications.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue in the repository.

---

**Built with ❤️ using NestJS** - Production-ready from day one 🚀
