# Train-in-Editor API Server

A comprehensive API server for the Train-in-Editor VS Code extension, providing authentication, content management, progress tracking, and AI-powered features.

## Features

- **Authentication**: Email OTP-based authentication with JWT tokens
- **Content Management**: CRUD operations for Content Resource Objects (CROs)
- **Progress Tracking**: User enrollment and progress monitoring
- **RAG & AI**: Search, coaching, and diagram synthesis endpoints
- **DS&A Support**: Code submission and evaluation
- **Assessments**: Timed assessments with integrity checks
- **Database**: PostgreSQL with Prisma ORM
- **Security**: Rate limiting, CORS, input validation
- **Documentation**: OpenAPI/Swagger documentation

## Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with email OTP
- **Validation**: Zod schemas
- **Documentation**: Swagger/OpenAPI
- **Email**: Nodemailer
- **File Upload**: Multer

## Prerequisites

- Node.js 18+ 
- PostgreSQL 13+
- npm or yarn

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Setup

Copy the example environment file and configure:

```bash
cp env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/learn_db?schema=public"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-here"
JWT_EXPIRES_IN="1h"
JWT_REFRESH_EXPIRES_IN="7d"

# Server Configuration
PORT=3000
NODE_ENV="development"

# Email Configuration (optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

### 3. Database Setup

Generate Prisma client and run migrations:

```bash
npm run db:generate
npm run db:push
```

### 4. Seed Database (Optional)

Populate the database with sample data:

```bash
npm run db:seed
```

### 5. Start Development Server

```bash
npm run dev
```

The API will be available at:
- **API**: http://localhost:3000
- **Documentation**: http://localhost:3000/docs
- **Health Check**: http://localhost:3000/healthz

## API Endpoints

### Authentication
- `POST /auth/otp` - Request OTP
- `POST /auth/verify` - Verify OTP and get JWT

### Content Management
- `GET /content/:id` - Get content by ID
- `POST /content` - Create/update content
- `POST /content/packs/import` - Import content pack
- `GET /content/packs/export` - Export content pack

### Progress & Enrollment
- `GET /progress/programs` - Get available programs
- `POST /progress/enroll` - Enroll in program
- `GET /progress/progress/me` - Get user progress

### RAG & AI
- `GET /rag/search` - Search knowledge base
- `POST /rag/coach/answer` - Ask AI coach
- `POST /rag/diagram/synthesize` - Generate diagrams

### DS&A
- `POST /dsa/submit` - Submit code solution

### Assessments
- `POST /assessments/start` - Start assessment
- `POST /assessments/submit` - Submit assessment

## Database Schema

The API uses PostgreSQL with the following main entities:

- **Users**: Authentication and user management
- **CROs**: Content Resource Objects (programs, lessons, etc.)
- **Enrollments**: User program enrollments
- **Progress**: User progress tracking
- **Submissions**: Code submissions and results
- **OTPs**: Email verification codes
- **References**: RAG knowledge base

## Development

### Available Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server

# Database
npm run db:generate  # Generate Prisma client
npm run db:push      # Push schema changes to database
npm run db:migrate   # Create and run migrations
npm run db:studio    # Open Prisma Studio
npm run db:seed      # Seed database with sample data

# Code Quality
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
npm test            # Run tests
```

### Project Structure

```
src/
├── main.ts              # Application entry point
├── middleware/          # Express middleware
│   ├── auth.ts         # Authentication middleware
│   └── errorHandler.ts # Error handling
├── routes/             # API route handlers
│   ├── auth.ts         # Authentication routes
│   ├── content.ts      # Content management
│   ├── progress.ts     # Progress tracking
│   ├── rag.ts          # RAG & AI features
│   ├── dsa.ts          # DS&A problems
│   └── assessment.ts   # Assessments
├── services/           # Business logic services
│   ├── database.ts     # Database service
│   ├── jwt.ts          # JWT service
│   └── email.ts        # Email service
└── utils/              # Utility functions
    └── logger.ts       # Logging utility
```

## Security

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable origin restrictions
- **Input Validation**: Zod schema validation
- **JWT Security**: Secure token generation and verification
- **SQL Injection**: Prisma ORM protection
- **XSS Protection**: Helmet.js security headers

## Monitoring

- **Health Checks**: `/healthz` endpoint for service monitoring
- **Structured Logging**: JSON-formatted logs with correlation IDs
- **Error Tracking**: Comprehensive error handling and logging
- **Database Monitoring**: Query logging in development

## Testing

Run the test suite:

```bash
npm test
```

## Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables

Ensure all required environment variables are set in production:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secure JWT signing key
- `NODE_ENV=production`
- Email configuration (if using email features)

### Docker

A Dockerfile is available for containerized deployment:

```bash
docker build -t learn-api-server .
docker run -p 3000:3000 learn-api-server
```

## Contributing

1. Follow the coding standards in `PRINCIPLES.md`
2. Write tests for new features
3. Update documentation for API changes
4. Use conventional commit messages

## License

This project is part of the Train-in-Editor educational platform.
