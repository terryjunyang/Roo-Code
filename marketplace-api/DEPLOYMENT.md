# Deployment Guide

This document provides comprehensive deployment instructions for the Roo Code Marketplace API.

## Quick Start

### 1. Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or start production server
npm start
```

### 2. Docker Deployment

```bash
# Build and run with Docker
docker build -t roo-marketplace-api .
docker run -p 3000:3000 \
  -v $(pwd)/mcps.yml:/app/mcps.yml:ro \
  -v $(pwd)/modes.yml:/app/modes.yml:ro \
  roo-marketplace-api
```

### 3. Docker Compose

```bash
# Start with Docker Compose
docker-compose up -d --build
```

### 4. Automated Deployment

```bash
# Use the deployment script
./deploy.sh --type docker --port 3000 --env production
./deploy.sh --type compose --env development
./deploy.sh --type local --port 8080
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment mode |
| `MCPS_FILE_PATH` | `./mcps.yml` | Path to MCPs configuration |
| `MODES_FILE_PATH` | `./modes.yml` | Path to Modes configuration |
| `ENABLE_CORS` | `true` | Enable CORS middleware |
| `ENABLE_COMPRESSION` | `true` | Enable compression |
| `ENABLE_HELMET` | `true` | Enable security headers |

## Production Deployment

### Prerequisites

- Node.js 18+
- Docker (optional)
- Reverse proxy (nginx/Apache) for production

### Steps

1. **Prepare configuration files**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

2. **Deploy with Docker (Recommended)**
   ```bash
   ./deploy.sh --type docker --port 3000 --env production
   ```

3. **Deploy with Docker Compose**
   ```bash
   ./deploy.sh --type compose --env production
   ```

4. **Deploy locally**
   ```bash
   ./deploy.sh --type local --port 3000 --env production
   ```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Monitoring

### Health Checks

The API provides built-in health monitoring:

```bash
# Check service health
curl http://localhost:3000/api/marketplace/health

# Get API information
curl http://localhost:3000/api/marketplace/info
```

### Docker Health Check

The Docker container includes automatic health checks:

```bash
# Check container health
docker ps
# Look for "healthy" status
```

### Logs

```bash
# Docker logs
docker logs roo-marketplace-api

# Docker Compose logs
docker-compose logs -f marketplace-api

# Local logs
# Logs are output to console
```

## Scaling

### Horizontal Scaling

Deploy multiple instances behind a load balancer:

```bash
# Start multiple containers
docker run -d --name api-1 -p 3001:3000 roo-marketplace-api
docker run -d --name api-2 -p 3002:3000 roo-marketplace-api
docker run -d --name api-3 -p 3003:3000 roo-marketplace-api
```

### Load Balancer Configuration

Use nginx, HAProxy, or cloud load balancers to distribute traffic.

## Security

### Production Security Checklist

- [ ] Enable HTTPS with SSL certificates
- [ ] Use environment variables for sensitive configuration
- [ ] Run containers as non-root user (already configured)
- [ ] Keep dependencies updated
- [ ] Monitor for security vulnerabilities
- [ ] Implement rate limiting at reverse proxy level
- [ ] Use firewall rules to restrict access

### Security Headers

The API includes security headers via Helmet.js:
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Referrer Policy
- And more...

## Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   # Find process using port
   lsof -i :3000
   # Kill process or use different port
   ```

2. **YAML file not found**
   ```bash
   # Check file paths
   ls -la mcps.yml modes.yml
   # Verify environment variables
   echo $MCPS_FILE_PATH $MODES_FILE_PATH
   ```

3. **Permission denied**
   ```bash
   # Fix file permissions
   chmod 644 mcps.yml modes.yml
   ```

4. **Docker build fails**
   ```bash
   # Clean Docker cache
   docker system prune -a
   # Rebuild
   docker build --no-cache -t roo-marketplace-api .
   ```

### Debug Mode

Enable debug logging:

```bash
export NODE_ENV=development
npm start
```

## Backup and Recovery

### Configuration Backup

```bash
# Backup configuration files
tar -czf marketplace-config-$(date +%Y%m%d).tar.gz mcps.yml modes.yml .env
```

### Disaster Recovery

1. Keep configuration files in version control
2. Use infrastructure as code for deployment
3. Implement automated backups
4. Test recovery procedures regularly

## Performance Optimization

### Caching

The API includes built-in caching:
- File content is cached in memory
- Cache is invalidated on file changes
- No external cache dependencies

### Compression

Enable compression for better performance:
```bash
export ENABLE_COMPRESSION=true
```

### Monitoring Performance

Monitor key metrics:
- Response time
- Memory usage
- CPU usage
- File system I/O

## Support

For issues and questions:
1. Check the logs first
2. Verify configuration
3. Test with curl commands
4. Check GitHub issues
5. Create new issue with details
