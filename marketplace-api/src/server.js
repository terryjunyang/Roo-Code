const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');

const config = require('./config');
const YamlLoader = require('./yamlLoader');
const FileWatcher = require('./fileWatcher');
const createMarketplaceRoutes = require('./routes/marketplace');

/**
 * Marketplace API Server
 */
class MarketplaceServer {
  constructor() {
    this.app = express();
    this.yamlLoader = new YamlLoader();
    this.fileWatcher = new FileWatcher(this.yamlLoader);
    this.server = null;
  }

  /**
   * Initialize the server
   */
  async initialize() {
    try {
      // Validate configuration
      const configValidation = config.validate();
      if (!configValidation.isValid) {
        console.error('Configuration validation failed:');
        configValidation.errors.forEach(error => console.error(`  - ${error}`));
        process.exit(1);
      }

      // Log configuration
      config.log();

      // Setup middleware
      this.setupMiddleware();

      // Setup routes
      this.setupRoutes();

      // Setup error handling
      this.setupErrorHandling();

      // Setup file watching
      await this.setupFileWatching();

      // Preload data
      await this.preloadData();

      console.log('Server initialized successfully');

    } catch (error) {
      console.error('Failed to initialize server:', error);
      process.exit(1);
    }
  }

  /**
   * Setup Express middleware
   */
  setupMiddleware() {
    // Security middleware
    if (config.enableHelmet) {
      this.app.use(helmet());
    }

    // CORS middleware
    if (config.enableCors) {
      this.app.use(cors({
        origin: true,
        credentials: true,
        methods: ['GET', 'HEAD', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
      }));
    }

    // Compression middleware
    if (config.enableCompression) {
      this.app.use(compression());
    }

    // JSON parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Request logging middleware
    this.app.use((req, res, next) => {
      const timestamp = new Date().toISOString();
      console.log(`${timestamp} ${req.method} ${req.url}`);
      next();
    });
  }

  /**
   * Setup API routes
   */
  setupRoutes() {
    // Marketplace routes
    this.app.use('/api/marketplace', createMarketplaceRoutes(this.yamlLoader));

    // Root endpoint
    this.app.get('/', (req, res) => {
      res.json({
        message: 'Roo Code Marketplace API',
        version: '1.0.0',
        status: 'running',
        endpoints: {
          info: '/api/marketplace/info',
          health: '/api/marketplace/health',
          mcps: '/api/marketplace/mcps',
          modes: '/api/marketplace/modes',
        },
      });
    });

    // 404 handler
    this.app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Not Found',
        message: `Route ${req.method} ${req.originalUrl} not found`,
        availableEndpoints: [
          'GET /',
          'GET /api/marketplace/info',
          'GET /api/marketplace/health',
          'GET /api/marketplace/mcps',
          'GET /api/marketplace/modes',
        ],
      });
    });
  }

  /**
   * Setup error handling middleware
   */
  setupErrorHandling() {
    this.app.use((error, req, res, next) => {
      console.error('Unhandled error:', error);
      
      res.status(500).json({
        error: 'Internal Server Error',
        message: config.nodeEnv === 'development' ? error.message : 'Something went wrong',
        timestamp: new Date().toISOString(),
      });
    });
  }

  /**
   * Setup file watching for hot reload
   */
  async setupFileWatching() {
    // Watch MCPs file
    this.fileWatcher.watchFile(config.mcpsFilePath, (filePath) => {
      console.log(`MCPs file changed, cache cleared: ${filePath}`);
    });

    // Watch Modes file
    this.fileWatcher.watchFile(config.modesFilePath, (filePath) => {
      console.log(`Modes file changed, cache cleared: ${filePath}`);
    });

    console.log('File watching setup completed');
  }

  /**
   * Preload data to validate files and warm cache
   */
  async preloadData() {
    try {
      console.log('Preloading data...');
      
      const mcpsData = await this.yamlLoader.loadFile(config.mcpsFilePath);
      const modesData = await this.yamlLoader.loadFile(config.modesFilePath);

      console.log(`Preloaded ${mcpsData.items.length} MCPs and ${modesData.items.length} modes`);
      
    } catch (error) {
      console.warn('Warning: Failed to preload data:', error.message);
    }
  }

  /**
   * Start the server
   */
  async start() {
    await this.initialize();

    return new Promise((resolve, reject) => {
      this.server = this.app.listen(config.port, (error) => {
        if (error) {
          reject(error);
          return;
        }

        console.log(`🚀 Marketplace API server running on port ${config.port}`);
        console.log(`📖 API documentation: http://localhost:${config.port}/api/marketplace/info`);
        console.log(`❤️  Health check: http://localhost:${config.port}/api/marketplace/health`);
        
        resolve(this.server);
      });
    });
  }

  /**
   * Stop the server gracefully
   */
  async stop() {
    console.log('Shutting down server...');

    // Stop file watchers
    await this.fileWatcher.stopAll();

    // Close server
    if (this.server) {
      return new Promise((resolve) => {
        this.server.close(() => {
          console.log('Server stopped');
          resolve();
        });
      });
    }
  }
}

// Handle graceful shutdown
const server = new MarketplaceServer();

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM signal');
  await server.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('Received SIGINT signal');
  await server.stop();
  process.exit(0);
});

// Start server if this file is run directly
if (require.main === module) {
  server.start().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
}

module.exports = MarketplaceServer;
