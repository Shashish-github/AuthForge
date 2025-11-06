#!/bin/bash

# AuthForge Docker Deployment Script
# This script automates the deployment process

set -e

echo "🚀 AuthForge Docker Deployment Script"
echo "======================================"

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
    print_status "Checking Docker installation..."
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

# Create necessary directories
create_directories() {
    print_status "Creating necessary directories..."
    mkdir -p logs
    mkdir -p backups
    mkdir -p ssl
    print_success "Directories created"
}

# Setup environment variables
setup_environment() {
    print_status "Setting up environment variables..."
    
    if [ ! -f .env ]; then
        print_warning ".env file not found. Creating from template..."
        cp .env.docker .env
        print_warning "Please edit .env file with your actual values before proceeding"
        read -p "Press Enter to continue after editing .env file..."
    fi
    
    print_success "Environment setup complete"
}

# Build and start services
deploy_services() {
    print_status "Building and starting Docker services..."
    
    # Stop existing containers
    docker-compose down 2>/dev/null || true
    
    # Build and start services
    docker-compose up --build -d
    
    print_success "Services started successfully"
}

# Wait for services to be healthy
wait_for_services() {
    print_status "Waiting for services to be healthy..."
    
    # Wait for MongoDB
    print_status "Waiting for MongoDB..."
    timeout 60 bash -c 'until docker-compose exec mongodb mongosh --eval "db.adminCommand(\"ping\")" > /dev/null 2>&1; do sleep 2; done'
    
    # Wait for API
    print_status "Waiting for API..."
    timeout 60 bash -c 'until curl -f http://localhost:5000/api/auth/health > /dev/null 2>&1; do sleep 2; done'
    
    # Wait for Frontend
    print_status "Waiting for Frontend..."
    timeout 60 bash -c 'until curl -f http://localhost:3000 > /dev/null 2>&1; do sleep 2; done'
    
    print_success "All services are healthy"
}

# Seed the database
seed_database() {
    print_status "Seeding database with initial data..."
    docker-compose exec api npm run seed
    print_success "Database seeded successfully"
}

# Show deployment status
show_status() {
    echo ""
    echo "🎉 Deployment Complete!"
    echo "======================"
    echo ""
    echo "📱 Application URLs:"
    echo "   Frontend: http://localhost:3000"
    echo "   Backend API: http://localhost:5000"
    echo "   API Health: http://localhost:5000/api/auth/health"
    echo ""
    echo "🔑 Test Credentials:"
    echo "   Admin: admin@example.com / admin123"
    echo "   Editor: editor@example.com / editor123"
    echo "   Viewer: viewer@example.com / viewer123"
    echo ""
    echo "🐳 Docker Commands:"
    echo "   View logs: docker-compose logs -f"
    echo "   Stop services: docker-compose down"
    echo "   Restart services: docker-compose restart"
    echo ""
}

# Main deployment process
main() {
    check_docker
    create_directories
    setup_environment
    deploy_services
    wait_for_services
    seed_database
    show_status
}

# Handle script interruption
trap 'print_error "Deployment interrupted"; exit 1' INT TERM

# Run main function
main

print_success "AuthForge application deployed successfully! 🚀"