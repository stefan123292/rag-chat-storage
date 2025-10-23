# Quick Start Guide

Get the RAG Chat Storage Microservice running in under 5 minutes! 🚀

## Prerequisites Check

```bash
# Check Node.js version (need 20+)
node --version

# Check Docker (optional)
docker --version
docker-compose --version
```

## Option 1: Docker Setup (Fastest) ⚡

**1. Clone and navigate:**
```bash
cd rag-chat-storage
```

**2. Start everything:**
```bash
docker-compose up -d
```

**3. Verify it's running:**
```bash
curl http://localhost:3000/health
```

**4. Access the services:**
- **API**: http://localhost:3000
- **Swagger Docs**: http://localhost:3000/api-docs
- **Database UI**: http://localhost:8080

**5. Make your first API call:**
```bash
# Create a session
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{"userId": "user-123", "title": "My First Chat"}'
```

That's it! You're ready to use the API. 🎉

---

## Option 2: Local Development Setup

**1. Install dependencies:**
```bash
npm install
```

**2. Start PostgreSQL (Docker):**
```bash
docker run -d \
  --name rag-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=rag_chat_storage \
  -p 5432:5432 \
  postgres:16-alpine
```

**3. Configure environment:**
```bash
# .env file is already created with development defaults
# API key is: dev-api-key-12345
```

**4. Start the application:**
```bash
npm run start:dev
```

**5. Verify it's running:**
```bash
curl http://localhost:3000/health
```

---

## Testing the API

### 1. Create a Chat Session

```bash
curl -X POST http://localhost:3000/api/sessions \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "userId": "user-123",
    "title": "RAG Chat about AI"
  }'
```

**Response:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "userId": "user-123",
  "title": "RAG Chat about AI",
  "isFavorite": false,
  "createdAt": "2025-10-18T19:00:00.000Z",
  "updatedAt": "2025-10-18T19:00:00.000Z"
}
```

### 2. Add Messages to the Session

```bash
# User message
curl -X POST http://localhost:3000/api/sessions/{SESSION_ID}/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "sender": "user",
    "content": "What is machine learning?"
  }'

# Assistant message with RAG context
curl -X POST http://localhost:3000/api/sessions/{SESSION_ID}/messages \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{
    "sender": "assistant",
    "content": "Machine learning is a subset of AI...",
    "context": {
      "documents": ["doc_ml_intro.pdf", "doc_ai_basics.md"],
      "scores": [0.95, 0.87],
      "model": "gpt-4"
    }
  }'
```

### 3. Get All Sessions

```bash
curl -X GET "http://localhost:3000/api/sessions?page=1&limit=10" \
  -H "x-api-key: dev-api-key-12345"
```

### 4. Get Session Messages

```bash
curl -X GET "http://localhost:3000/api/sessions/{SESSION_ID}/messages" \
  -H "x-api-key: dev-api-key-12345"
```

### 5. Update Session (Mark as Favorite)

```bash
curl -X PATCH http://localhost:3000/api/sessions/{SESSION_ID} \
  -H "Content-Type: application/json" \
  -H "x-api-key: dev-api-key-12345" \
  -d '{"isFavorite": true}'
```

### 6. Search Sessions

```bash
# Search by title
curl -X GET "http://localhost:3000/api/sessions?search=AI&page=1" \
  -H "x-api-key: dev-api-key-12345"

# Get favorites only
curl -X GET "http://localhost:3000/api/sessions?isFavorite=true" \
  -H "x-api-key: dev-api-key-12345"

# Filter by user
curl -X GET "http://localhost:3000/api/sessions?userId=user-123" \
  -H "x-api-key: dev-api-key-12345"
```

### 7. Delete Session

```bash
curl -X DELETE http://localhost:3000/api/sessions/{SESSION_ID} \
  -H "x-api-key: dev-api-key-12345"
```

---

## Explore Swagger UI

Open your browser and go to: **http://localhost:3000/api-docs**

- Interactive API documentation
- Try out endpoints directly
- See request/response examples
- View schemas and validations

---

## Check Database

**Using Adminer (Docker setup only):**

1. Go to http://localhost:8080
2. Login with:
   - **System**: PostgreSQL
   - **Server**: postgres
   - **Username**: postgres
   - **Password**: postgres
   - **Database**: rag_chat_storage

**Using psql:**
```bash
docker exec -it rag-chat-postgres psql -U postgres -d rag_chat_storage

# View tables
\dt

# View sessions
SELECT * FROM chat_sessions;

# View messages
SELECT * FROM chat_messages;
```

---

## Run Tests

```bash
# Unit tests
npm test

# With coverage
npm run test:cov

# Watch mode (for development)
npm run test:watch
```

---

## Stopping the Application

**Docker:**
```bash
# Stop all containers
docker-compose down

# Stop and remove volumes (deletes data)
docker-compose down -v
```

**Local:**
```bash
# Stop the app (Ctrl+C)
# Stop PostgreSQL container
docker stop rag-postgres
docker rm rag-postgres
```

---

## Common Issues & Solutions

### Port 3000 already in use
```bash
# Change PORT in .env file
PORT=3001
```

### Database connection failed
```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Restart PostgreSQL
docker restart rag-chat-postgres
```

### API key not working
```bash
# Check your .env file
cat .env | grep API_KEY

# Default key is: dev-api-key-12345
```

### Docker build issues
```bash
# Rebuild without cache
docker-compose build --no-cache
docker-compose up -d
```

---

## Next Steps

1. **Read the Full README**: [README.md](./README.md)
2. **Understand Architecture**: [ARCHITECTURE.md](./ARCHITECTURE.md)
3. **Explore API Docs**: http://localhost:3000/api-docs
4. **Run Tests**: `npm run test:cov`
5. **Customize Configuration**: Edit `.env` file
6. **Deploy to Production**: Follow Docker deployment guide

---

## API Authentication

**All endpoints (except `/health` and `/api-docs`) require API key authentication.**

Add this header to every request:
```
x-api-key: dev-api-key-12345
```

**For production, change the API key in `.env`:**
```env
API_KEY=your-super-secure-production-key-here
```

---

## Getting Help

- **Health Check**: http://localhost:3000/health
- **API Docs**: http://localhost:3000/api-docs
- **Logs**: `docker-compose logs -f app`
- **Database**: http://localhost:8080

---

**You're all set! Start building amazing RAG applications! 🎯**





