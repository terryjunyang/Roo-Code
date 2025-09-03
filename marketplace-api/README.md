# Roo Code Marketplace API

A lightweight RESTful API service that provides AI model providers (MCPs) and work modes data for the Roo Code extension. The service reads data from local YAML configuration files and supports hot reloading.

## Features

- 🚀 **RESTful API** - Clean and simple REST endpoints
- 📄 **Multiple Formats** - Support for both YAML and JSON output
- 🔄 **Hot Reload** - Automatic file change detection and cache invalidation
- 🐳 **Docker Ready** - Easy containerized deployment
- 🛡️ **Security** - Built-in security middleware with Helmet
- 📊 **Health Checks** - Comprehensive health monitoring
- ⚡ **Performance** - Compression and caching for optimal performance

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/terryjunyang/Roo-Code.git
cd Roo-Code/marketplace-api

# Install dependencies
npm install

# Start the server
npm start
```

The server will start on `http://localhost:3000` by default.

## API Endpoints

### Get MCPs List
```http
GET /api/marketplace/mcps
```

**Query Parameters:**
- `format` (optional): `json` | `yaml` (default: `yaml`)

**Example:**
```bash
# Get MCPs in YAML format (default)
curl http://localhost:3000/api/marketplace/mcps

# Get MCPs in JSON format
curl http://localhost:3000/api/marketplace/mcps?format=json
```

### Get Modes List
```http
GET /api/marketplace/modes
```

**Query Parameters:**
- `format` (optional): `json` | `yaml` (default: `yaml`)

**Example:**
```bash
# Get modes in YAML format (default)
curl http://localhost:3000/api/marketplace/modes

# Get modes in JSON format
curl http://localhost:3000/api/marketplace/modes?format=json
```

### Health Check
```http
GET /api/marketplace/health
```

Returns server health status, file information, and cache statistics.

### API Information
```http
GET /api/marketplace/info
```

Returns API documentation and configuration details.

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `MCPS_FILE_PATH` | `./mcps.yml` | Path to MCPs YAML file |
| `MODES_FILE_PATH` | `./modes.yml` | Path to Modes YAML file |
| `NODE_ENV` | `development` | Environment mode |
| `ENABLE_CORS` | `true` | Enable CORS middleware |
| `ENABLE_COMPRESSION` | `true` | Enable compression middleware |
| `ENABLE_HELMET` | `true` | Enable security middleware |

### Configuration File

Copy `.env.example` to `.env` and modify as needed:

```bash
cp .env.example .env
```

## File Formats

### MCPs Configuration (mcps.yml)

```yaml
items:
  - id: 'example-mcp'
    name: 'Example MCP'
    description: 'An example Model Context Protocol server'
    author: 'author-name'
    url: 'https://github.com/example/example-mcp'
    tags:
      - 'example'
      - 'development'
    content:
      - name: 'Installation Method 1'
        prerequisites:
          - 'Python 3.8+'
        content: |
          {
            "command": "python",
            "args": ["-m", "example_mcp"]
          }
```

### Modes Configuration (modes.yml)

```yaml
items:
  - id: example-mode
    name: Example Mode
    description: An example development mode
    author: "@example"
    tags:
      - example
      - development
    content: |-
      slug: example-mode
      name: 🔧 Example Mode
      roleDefinition: |
        You are an example mode for demonstration purposes.
      whenToUse: Use this mode for example tasks.
      description: Example mode description.
      groups:
        - read
        - edit
        - command
        - mcp
      source: project
```

## Docker Deployment

### Build and Run

```bash
# Build the Docker image
docker build -t roo-marketplace-api .

# Run the container
docker run -p 3000:3000 \
  -v $(pwd)/mcps.yml:/app/mcps.yml \
  -v $(pwd)/modes.yml:/app/modes.yml \
  roo-marketplace-api
```

### Docker Compose

```yaml
version: '3.8'
services:
  marketplace-api:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./mcps.yml:/app/mcps.yml
      - ./modes.yml:/app/modes.yml
    environment:
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
```

## Development

### Scripts

```bash
# Start development server with auto-reload
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Fix linting issues
npm run lint:fix
```

### Hot Reload

The service automatically detects changes to YAML configuration files and reloads them without restarting the server. This enables seamless updates to marketplace data.

## Testing

Test the API endpoints:

```bash
# Test health endpoint
curl http://localhost:3000/api/marketplace/health

# Test MCPs endpoint
curl http://localhost:3000/api/marketplace/mcps?format=json

# Test Modes endpoint  
curl http://localhost:3000/api/marketplace/modes?format=json
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
