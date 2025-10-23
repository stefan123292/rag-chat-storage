# Architecture Overview

## System Design

This RAG Chat Storage Microservice follows **Clean Architecture** principles and **Domain-Driven Design (DDD)** patterns, ensuring scalability, maintainability, and testability.

## Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│                    API Layer (Controllers)               │
│  • HTTP Request/Response handling                        │
│  • Swagger documentation                                 │
│  • Input validation (DTOs)                               │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                   Security Layer                         │
│  • API Key Authentication Guard                          │
│  • Rate Limiting (Throttler)                             │
│  • CORS & Helmet                                         │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                Business Logic Layer (Services)           │
│  • Session management logic                              │
│  • Message storage logic                                 │
│  • Business validations                                  │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                  Data Access Layer (TypeORM)             │
│  • Repository pattern                                    │
│  • Database operations                                   │
│  • Query optimization                                    │
└─────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────┐
│                    Database (PostgreSQL)                 │
│  • Data persistence                                      │
│  • Indexes for performance                               │
│  • Referential integrity                                 │
└─────────────────────────────────────────────────────────┘
```

## Request Flow

```
1. HTTP Request arrives at Controller
   ↓
2. API Key Guard validates authentication
   ↓
3. Throttler Guard checks rate limits
   ↓
4. ValidationPipe validates request DTO
   ↓
5. Logging Interceptor logs request
   ↓
6. Controller delegates to Service
   ↓
7. Service executes business logic
   ↓
8. Service interacts with Repository (TypeORM)
   ↓
9. Database query executed
   ↓
10. Response flows back through layers
    ↓
11. Transform Interceptor formats response
    ↓
12. HTTP Response sent to client
```

## Security Architecture

### Defense in Depth

1. **Network Layer**: Docker network isolation
2. **Application Layer**: API key authentication
3. **Rate Limiting**: Throttler preventing abuse
4. **Input Validation**: Class-validator DTOs
5. **Database Layer**: TypeORM parameterized queries
6. **Headers**: Helmet security headers
7. **CORS**: Controlled cross-origin access

### Authentication Flow

```
Client Request
   ↓
Check x-api-key header
   ↓
Compare with configured API_KEY
   ↓
✓ Valid → Continue to endpoint
✗ Invalid → 401 Unauthorized
```

## Database Design

### Entity Relationship Diagram

```
┌─────────────────────────┐
│      ChatSession        │
├─────────────────────────┤
│ id (PK, UUID)           │
│ userId (indexed)        │
│ title                   │
│ isFavorite (indexed)    │
│ createdAt (indexed)     │
│ updatedAt               │
│ deletedAt (soft delete) │
└─────────────────────────┘
           │ 1
           │
           │ has many
           │
           │ *
┌─────────────────────────┐
│      ChatMessage        │
├─────────────────────────┤
│ id (PK, UUID)           │
│ sessionId (FK, indexed) │
│ sender (enum)           │
│ content (text)          │
│ context (JSONB)         │
│ timestamp (indexed)     │
└─────────────────────────┘
```

### Indexing Strategy

**Primary Indexes:**
- `sessions.id` - Primary key lookup
- `messages.id` - Primary key lookup

**Performance Indexes:**
- `sessions(userId, createdAt)` - User's recent sessions
- `sessions(userId, isFavorite)` - User's favorites
- `messages(sessionId, timestamp)` - Session message history

**Benefits:**
- Fast session retrieval per user
- Efficient favorite filtering
- Quick message chronological ordering
- Optimized pagination queries

## Scalability Considerations

### Horizontal Scaling

The application is **stateless** and can be scaled horizontally:

```
        Load Balancer
              ↓
    ┌─────────┬─────────┐
    ↓         ↓         ↓
  App 1     App 2     App 3
    ↓         ↓         ↓
    └─────────┴─────────┘
              ↓
      PostgreSQL (Primary)
              ↓
    PostgreSQL (Replicas)
```

### Database Scaling

1. **Read Replicas**: Distribute read queries
2. **Connection Pooling**: TypeORM built-in pooling
3. **Indexing**: Optimized for common queries
4. **Partitioning**: Future - partition by userId or date
5. **Archiving**: Future - archive old sessions

### Caching Strategy (Future)

```
Application → Redis Cache → PostgreSQL
              ↑
        Cache sessions metadata
        Cache recent messages
        TTL: 5-15 minutes
```

## Monitoring & Observability

### Health Checks

- **Database**: Ping check
- **Memory**: Heap and RSS monitoring
- **Disk**: Storage threshold check
- **Custom**: Add service-specific health indicators

### Logging Strategy

**Log Levels:**
- `error`: System errors, exceptions
- `warn`: Degraded performance, retries
- `info`: Request/response, business events
- `debug`: Detailed debugging information

**Structured Logging:**
```json
{
  "timestamp": "2025-10-18T19:00:00Z",
  "level": "info",
  "context": "SessionsService",
  "message": "Created session abc-123",
  "userId": "user-456",
  "requestId": "req-789"
}
```

## Error Handling

### Exception Filter Hierarchy

```
Global Exception Filter
   ↓
Catches all exceptions
   ↓
├─ HttpException → Format & log → 4xx/5xx response
├─ TypeORM Error → Log → 500 Internal Server Error
└─ Unknown Error → Log with stack → 500 Internal Server Error
```

### Error Response Format

```json
{
  "statusCode": 404,
  "timestamp": "2025-10-18T19:00:00.000Z",
  "path": "/api/sessions/abc-123",
  "method": "GET",
  "error": "NotFoundException",
  "message": "Session with ID abc-123 not found"
}
```

## Performance Optimizations

### Database Query Optimization

1. **Selective Loading**: Only load needed relations
2. **Pagination**: Limit result sets
3. **Indexes**: Fast lookups on filtered columns
4. **Query Plan Analysis**: Regular EXPLAIN ANALYZE

### Application Optimization

1. **Validation Caching**: Class-validator caches schemas
2. **Transform Once**: DTOs transform at entry point
3. **Async Operations**: Non-blocking I/O throughout
4. **Connection Pooling**: Reuse database connections

## Deployment Architecture

### Docker Compose (Development/Testing)

```
┌──────────────────────────────────────┐
│         Docker Network               │
│  ┌────────────┐  ┌────────────┐     │
│  │  NestJS    │  │ PostgreSQL │     │
│  │  App       │→ │            │     │
│  │  :3000     │  │  :5432     │     │
│  └────────────┘  └────────────┘     │
│       ↑               ↑              │
│       │         ┌────────────┐       │
│       │         │  Adminer   │       │
│       │         │  :8080     │       │
│       │         └────────────┘       │
└───────┼──────────────────────────────┘
        │
   External Access
```

### Production Deployment (Kubernetes Example)

```
              Ingress
                ↓
          Load Balancer
                ↓
        ┌───────────────┐
        │   Service     │
        └───────────────┘
                ↓
    ┌──────────┴──────────┐
    ↓         ↓           ↓
  Pod 1    Pod 2      Pod 3
    ↓         ↓           ↓
    └─────────┴───────────┘
                ↓
          PostgreSQL
      (Managed Service)
```

## API Design Principles

### RESTful Conventions

- **Resources**: `/api/sessions`, `/api/sessions/:id/messages`
- **HTTP Methods**: GET (read), POST (create), PATCH (update), DELETE (delete)
- **Status Codes**: 200 (OK), 201 (Created), 204 (No Content), 400 (Bad Request), 401 (Unauthorized), 404 (Not Found), 500 (Server Error)

### Response Structure

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2025-10-18T19:00:00.000Z"
}
```

**Error Response:**
```json
{
  "statusCode": 400,
  "timestamp": "2025-10-18T19:00:00.000Z",
  "path": "/api/sessions",
  "method": "POST",
  "error": "BadRequestException",
  "message": "Validation failed"
}
```

### Pagination Format

```json
{
  "data": [ ... ],
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10
  }
}
```

## Future Enhancements

### Phase 2 Features

1. **Full-text search**: PostgreSQL FTS or Elasticsearch
2. **Message reactions**: Likes, ratings on messages
3. **Export functionality**: PDF, JSON, Markdown exports
4. **Webhooks**: Real-time notifications
5. **Audit logging**: Complete audit trail
6. **Multi-tenancy**: Tenant isolation

### Observability Enhancements

1. **Distributed tracing**: OpenTelemetry integration
2. **Metrics**: Prometheus metrics endpoint
3. **APM**: Application Performance Monitoring
4. **Alerting**: PagerDuty/Slack integration

### Performance Enhancements

1. **Redis caching**: Session and message caching
2. **Message queue**: Bull/RabbitMQ for async tasks
3. **CDN**: Static asset delivery
4. **Database tuning**: Query optimization, sharding

## Technology Decisions

### Why NestJS?

- **Enterprise-ready**: Production-grade architecture out of the box
- **TypeScript**: Type safety and better DX
- **Modular**: Easy to scale and maintain
- **Dependency Injection**: Testable and loosely coupled
- **Rich ecosystem**: Extensive library support

### Why PostgreSQL?

- **JSONB support**: Perfect for RAG context storage
- **ACID compliance**: Data integrity guaranteed
- **Performance**: Excellent query optimization
- **Indexing**: GIN indexes for JSONB queries
- **Mature**: Battle-tested in production

### Why TypeORM?

- **Type safety**: TypeScript-first ORM
- **Migrations**: Database version control
- **Active Record & Repository**: Flexible patterns
- **Query builder**: Complex queries with type safety
- **Connection pooling**: Built-in optimization

## Conclusion

This architecture provides:
- ✅ **Scalability**: Horizontal scaling ready
- ✅ **Security**: Multiple defense layers
- ✅ **Maintainability**: Clean code, modular structure
- ✅ **Performance**: Optimized queries and indexes
- ✅ **Observability**: Comprehensive logging and health checks
- ✅ **Reliability**: Error handling and graceful degradation

Built for **production** from day one. 🚀





