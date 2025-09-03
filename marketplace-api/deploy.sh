#!/bin/bash

# Roo Code Marketplace API Deployment Script
# This script helps deploy the marketplace API in different environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
DEPLOYMENT_TYPE="docker"
PORT=3000
ENVIRONMENT="production"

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

# Function to show usage
show_usage() {
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -t, --type TYPE        Deployment type: docker, compose, local (default: docker)"
    echo "  -p, --port PORT        Port to run on (default: 3000)"
    echo "  -e, --env ENV          Environment: development, production (default: production)"
    echo "  -h, --help             Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 --type docker --port 8080"
    echo "  $0 --type compose --env development"
    echo "  $0 --type local --port 3001"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -t|--type)
            DEPLOYMENT_TYPE="$2"
            shift 2
            ;;
        -p|--port)
            PORT="$2"
            shift 2
            ;;
        -e|--env)
            ENVIRONMENT="$2"
            shift 2
            ;;
        -h|--help)
            show_usage
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_usage
            exit 1
            ;;
    esac
done

# Validate deployment type
if [[ ! "$DEPLOYMENT_TYPE" =~ ^(docker|compose|local)$ ]]; then
    print_error "Invalid deployment type: $DEPLOYMENT_TYPE"
    print_error "Valid types: docker, compose, local"
    exit 1
fi

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(development|production)$ ]]; then
    print_error "Invalid environment: $ENVIRONMENT"
    print_error "Valid environments: development, production"
    exit 1
fi

print_status "Starting deployment..."
print_status "Type: $DEPLOYMENT_TYPE"
print_status "Port: $PORT"
print_status "Environment: $ENVIRONMENT"

# Check if required files exist
if [[ ! -f "mcps.yml" ]]; then
    print_error "mcps.yml file not found!"
    exit 1
fi

if [[ ! -f "modes.yml" ]]; then
    print_error "modes.yml file not found!"
    exit 1
fi

# Deploy based on type
case $DEPLOYMENT_TYPE in
    "docker")
        print_status "Building Docker image..."
        docker build -t roo-marketplace-api .
        
        print_status "Stopping existing container if running..."
        docker stop roo-marketplace-api 2>/dev/null || true
        docker rm roo-marketplace-api 2>/dev/null || true
        
        print_status "Starting new container..."
        docker run -d \
            --name roo-marketplace-api \
            -p "$PORT:3000" \
            -v "$(pwd)/mcps.yml:/app/mcps.yml:ro" \
            -v "$(pwd)/modes.yml:/app/modes.yml:ro" \
            -e NODE_ENV="$ENVIRONMENT" \
            -e PORT=3000 \
            --restart unless-stopped \
            roo-marketplace-api
        
        print_success "Docker container started successfully!"
        ;;
        
    "compose")
        print_status "Using Docker Compose..."
        
        # Create .env file for docker-compose
        cat > .env << EOF
PORT=$PORT
NODE_ENV=$ENVIRONMENT
ENABLE_CORS=true
ENABLE_COMPRESSION=true
ENABLE_HELMET=true
EOF
        
        print_status "Starting services with Docker Compose..."
        docker-compose down 2>/dev/null || true
        docker-compose up -d --build
        
        print_success "Docker Compose services started successfully!"
        ;;
        
    "local")
        print_status "Installing dependencies..."
        npm install
        
        print_status "Starting local server..."
        export PORT="$PORT"
        export NODE_ENV="$ENVIRONMENT"
        export MCPS_FILE_PATH="$(pwd)/mcps.yml"
        export MODES_FILE_PATH="$(pwd)/modes.yml"
        
        if [[ "$ENVIRONMENT" == "development" ]]; then
            npm run dev
        else
            npm start
        fi
        ;;
esac

# Wait a moment and check if service is running
sleep 5

print_status "Checking service health..."
if curl -s "http://localhost:$PORT/api/marketplace/health" > /dev/null; then
    print_success "Service is running and healthy!"
    print_success "API available at: http://localhost:$PORT"
    print_success "Health check: http://localhost:$PORT/api/marketplace/health"
    print_success "API info: http://localhost:$PORT/api/marketplace/info"
else
    print_warning "Service might still be starting up..."
    print_warning "Check logs if the service doesn't respond in a few moments"
fi

print_success "Deployment completed!"
