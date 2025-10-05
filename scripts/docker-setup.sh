#!/bin/bash
# Docker setup script for Learn Platform

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is installed
check_docker() {
    if ! command -v docker &> /dev/null; then
        print_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose is not installed. Please install Docker Compose first."
        exit 1
    fi
    
    print_success "Docker and Docker Compose are installed"
}

# Check if .env file exists
check_env() {
    if [ ! -f .env ]; then
        print_warning ".env file not found. Creating from env.example..."
        cp env.example .env
        print_warning "Please update .env file with your configuration before continuing."
        read -p "Press Enter to continue after updating .env file..."
    fi
    print_success ".env file found"
}

# Build Docker images
build_images() {
    print_status "Building Docker images..."
    
    # Build sandbox execution containers
    print_status "Building TypeScript sandbox container..."
    docker build -t learn-sandbox-typescript ./docker/sandbox-exec/containers/typescript/
    
    print_status "Building Python sandbox container..."
    docker build -t learn-sandbox-python ./docker/sandbox-exec/containers/python/
    
    print_status "Building Java sandbox container..."
    docker build -t learn-sandbox-java ./docker/sandbox-exec/containers/java/
    
    print_success "All sandbox containers built successfully"
}

# Start development environment
start_dev() {
    print_status "Starting development environment..."
    docker-compose -f docker-compose.dev.yml up -d
    
    print_status "Waiting for services to be ready..."
    sleep 10
    
    # Check if services are running
    if docker-compose -f docker-compose.dev.yml ps | grep -q "Up"; then
        print_success "Development environment started successfully"
        print_status "Services available at:"
        print_status "  - API Server: http://localhost:3000"
        print_status "  - Sandbox Service: http://localhost:3001"
        print_status "  - pgAdmin: http://localhost:5050 (admin@learn.dev / admin123)"
        print_status "  - PostgreSQL: localhost:5432"
        print_status "  - Redis: localhost:6379"
    else
        print_error "Failed to start development environment"
        exit 1
    fi
}

# Start production environment
start_prod() {
    print_status "Starting production environment..."
    docker-compose -f docker-compose.prod.yml up -d
    
    print_status "Waiting for services to be ready..."
    sleep 15
    
    # Check if services are running
    if docker-compose -f docker-compose.prod.yml ps | grep -q "Up"; then
        print_success "Production environment started successfully"
    else
        print_error "Failed to start production environment"
        exit 1
    fi
}

# Stop all services
stop_services() {
    print_status "Stopping all services..."
    docker-compose -f docker-compose.dev.yml down
    docker-compose -f docker-compose.prod.yml down
    print_success "All services stopped"
}

# Clean up Docker resources
cleanup() {
    print_status "Cleaning up Docker resources..."
    docker system prune -f
    docker volume prune -f
    print_success "Cleanup completed"
}

# Show logs
show_logs() {
    local service=${1:-""}
    if [ -z "$service" ]; then
        docker-compose -f docker-compose.dev.yml logs -f
    else
        docker-compose -f docker-compose.dev.yml logs -f "$service"
    fi
}

# Database operations
db_reset() {
    print_status "Resetting database..."
    docker-compose -f docker-compose.dev.yml down -v
    docker-compose -f docker-compose.dev.yml up -d postgres
    sleep 10
    print_success "Database reset completed"
}

# Main script
case "${1:-help}" in
    "dev")
        check_docker
        check_env
        build_images
        start_dev
        ;;
    "prod")
        check_docker
        check_env
        start_prod
        ;;
    "stop")
        stop_services
        ;;
    "cleanup")
        cleanup
        ;;
    "logs")
        show_logs "$2"
        ;;
    "db-reset")
        db_reset
        ;;
    "build")
        build_images
        ;;
    "help"|*)
        echo "Usage: $0 {dev|prod|stop|cleanup|logs|db-reset|build|help}"
        echo ""
        echo "Commands:"
        echo "  dev       - Start development environment"
        echo "  prod      - Start production environment"
        echo "  stop      - Stop all services"
        echo "  cleanup   - Clean up Docker resources"
        echo "  logs      - Show logs (optionally for specific service)"
        echo "  db-reset  - Reset database"
        echo "  build     - Build Docker images"
        echo "  help      - Show this help message"
        ;;
esac
