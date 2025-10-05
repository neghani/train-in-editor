# Docker Setup for Train-in-Editor Platform

This document explains how to set up and run the Train-in-Editor platform using Docker.

## Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Git
- Node.js 18+ (for local development)

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd integrated-teaching-model
cp env.example .env
# Edit .env with your configuration
```

### 2. Start Development Environment

```bash
# Make the setup script executable
chmod +x scripts/docker-setup.sh

# Start development environment
./scripts/docker-setup.sh dev
```

This will:
- Build all Docker images
- Start PostgreSQL with pgvector extension
- Start Redis for caching
- Start API server with hot reload
- Start sandbox execution service
- Start pgAdmin for database management

### 3. Access Services

- **API Server**: http://localhost:3000
- **API Documentation**: http://localhost:3000/docs
- **Sandbox Service**: http://localhost:3001
- **pgAdmin**: http://localhost:5050 (admin@learn.dev / admin123)
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## Docker Compose Files

### Development (`docker-compose.dev.yml`)
- Hot reload enabled
- Debug ports exposed
- pgAdmin included
- Volume mounts for live code changes

### Production (`docker-compose.prod.yml`)
- Optimized for production
- Resource limits set
- No debug ports
- Persistent volumes

### Base (`docker-compose.yml`)
- Basic configuration
- Used as base for other compose files

## Database Schema

The PostgreSQL database includes:

### Core Tables
- `users` - User accounts and roles
- `cros` - Content Resource Objects (lessons, problems, etc.)
- `enrollments` - User program enrollments
- `submissions` - Code submissions and results
- `refs` - Reference materials with vector embeddings

### Additional Tables
- `assessments` - Timed assessments
- `assessment_sessions` - Assessment attempts
- `badges` - Achievement badges
- `user_badges` - User badge assignments
- `telemetry_events` - Analytics events (opt-in)

### Extensions
- `uuid-ossp` - UUID generation
- `pgvector` - Vector similarity search for RAG

## Sandbox Execution

The platform includes Docker containers for code execution:

### Supported Languages
- **TypeScript/Node.js** - `learn-sandbox-typescript`
- **Python** - `learn-sandbox-python`
- **Java** - `learn-sandbox-java`

### Security Features
- Resource limits (CPU, memory, time)
- No network access by default
- Read-only file system
- User isolation

## Environment Variables

Key environment variables (see `env.example`):

```bash
# Database
DATABASE_URL=postgresql://learn_user:learn_password@postgres:5432/learn_db
POSTGRES_DB=learn_db
POSTGRES_USER=learn_user
POSTGRES_PASSWORD=learn_password

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d

# API
API_PORT=3000
API_HOST=0.0.0.0
NODE_ENV=development

# Sandbox
SANDBOX_PORT=3001
SANDBOX_HOST=0.0.0.0
```

## Management Commands

### Using the Setup Script

```bash
# Start development environment
./scripts/docker-setup.sh dev

# Start production environment
./scripts/docker-setup.sh prod

# Stop all services
./scripts/docker-setup.sh stop

# View logs
./scripts/docker-setup.sh logs
./scripts/docker-setup.sh logs api-server

# Reset database
./scripts/docker-setup.sh db-reset

# Clean up Docker resources
./scripts/docker-setup.sh cleanup

# Build images only
./scripts/docker-setup.sh build
```

### Using Docker Compose Directly

```bash
# Development
docker-compose -f docker-compose.dev.yml up -d
docker-compose -f docker-compose.dev.yml down

# Production
docker-compose -f docker-compose.prod.yml up -d
docker-compose -f docker-compose.prod.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs -f
```

## Database Management

### Accessing PostgreSQL

```bash
# Using Docker
docker exec -it learn-postgres-dev psql -U learn_user -d learn_db

# Using pgAdmin
# Open http://localhost:5050
# Login: admin@learn.dev / admin123
# Add server: host=postgres, port=5432, user=learn_user, password=learn_password
```

### Running Migrations

```bash
# Migrations are automatically run on container startup
# Manual migration (if needed)
docker exec -it learn-postgres-dev psql -U learn_user -d learn_db -f /docker-entrypoint-initdb.d/01-init-db.sql
```

## Development Workflow

### 1. Start Development Environment
```bash
./scripts/docker-setup.sh dev
```

### 2. Make Code Changes
- Edit files in `apps/api-server/src/`
- Changes are automatically reloaded
- Check logs: `./scripts/docker-setup.sh logs api-server`

### 3. Test API
```bash
# Health check
curl http://localhost:3000/healthz

# API documentation
open http://localhost:3000/docs
```

### 4. Database Operations
```bash
# Reset database
./scripts/docker-setup.sh db-reset

# View database logs
./scripts/docker-setup.sh logs postgres
```

## Production Deployment

### 1. Environment Setup
```bash
# Copy and configure production environment
cp env.example .env.prod
# Edit .env.prod with production values
```

### 2. Start Production
```bash
# Set environment
export NODE_ENV=production

# Start production services
./scripts/docker-setup.sh prod
```

### 3. Monitoring
```bash
# Check service status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## Troubleshooting

### Common Issues

1. **Port conflicts**
   ```bash
   # Check what's using the ports
   lsof -i :3000
   lsof -i :5432
   ```

2. **Database connection issues**
   ```bash
   # Check database logs
   ./scripts/docker-setup.sh logs postgres
   
   # Reset database
   ./scripts/docker-setup.sh db-reset
   ```

3. **Permission issues**
   ```bash
   # Fix script permissions
   chmod +x scripts/docker-setup.sh
   ```

4. **Docker resource issues**
   ```bash
   # Clean up Docker resources
   ./scripts/docker-setup.sh cleanup
   
   # Check Docker resources
   docker system df
   ```

### Logs and Debugging

```bash
# View all logs
./scripts/docker-setup.sh logs

# View specific service logs
./scripts/docker-setup.sh logs api-server
./scripts/docker-setup.sh logs postgres
./scripts/docker-setup.sh logs redis

# Follow logs in real-time
docker-compose -f docker-compose.dev.yml logs -f api-server
```

## Security Considerations

### Development
- Default passwords are used (change in production)
- Debug ports are exposed
- All services are accessible from host

### Production
- Use strong passwords
- Remove debug ports
- Configure firewall rules
- Use secrets management
- Enable SSL/TLS
- Regular security updates

## Performance Tuning

### Database
- Adjust `shared_buffers` in `docker/postgres/conf/postgresql.conf`
- Monitor query performance
- Add indexes as needed

### Application
- Adjust memory limits in `docker-compose.prod.yml`
- Monitor resource usage
- Scale services as needed

## Backup and Recovery

### Database Backup
```bash
# Create backup
docker exec learn-postgres-dev pg_dump -U learn_user learn_db > backup.sql

# Restore backup
docker exec -i learn-postgres-dev psql -U learn_user learn_db < backup.sql
```

### Volume Backup
```bash
# Backup volumes
docker run --rm -v learn_postgres_dev_data:/data -v $(pwd):/backup alpine tar czf /backup/postgres-backup.tar.gz -C /data .
```

## Contributing

When adding new services or modifying Docker configuration:

1. Update relevant Docker Compose files
2. Add environment variables to `env.example`
3. Update this documentation
4. Test with both development and production configurations
5. Update the setup script if needed

## Support

For issues related to Docker setup:
1. Check the troubleshooting section
2. Review Docker logs
3. Check GitHub issues
4. Create a new issue with logs and configuration details
