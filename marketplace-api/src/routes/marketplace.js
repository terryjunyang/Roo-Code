const express = require('express');
const yaml = require('js-yaml');
const config = require('../config');

/**
 * Create marketplace routes
 * @param {YamlLoader} yamlLoader - YAML loader instance
 * @returns {express.Router} Express router
 */
function createMarketplaceRoutes(yamlLoader) {
  const router = express.Router();

  /**
   * Get MCPs list
   * GET /api/marketplace/mcps
   * Query parameters:
   *   - format: 'json' | 'yaml' (default: 'yaml')
   */
  router.get('/mcps', async (req, res) => {
    try {
      const format = req.query.format || 'yaml';
      
      // Validate format parameter
      if (format !== 'json' && format !== 'yaml') {
        return res.status(400).json({
          error: 'Invalid format parameter. Must be "json" or "yaml"',
        });
      }

      // Load MCPs data
      const data = await yamlLoader.loadFile(config.mcpsFilePath);
      
      // Validate data structure
      const validation = yamlLoader.validateData(data, 'mcps');
      if (!validation.isValid) {
        console.error('MCPs data validation failed:', validation.errors);
        return res.status(500).json({
          error: 'Invalid MCPs data structure',
          details: validation.errors,
        });
      }

      // Return data in requested format
      if (format === 'json') {
        res.json(data);
      } else {
        res.set('Content-Type', 'application/x-yaml');
        res.send(yaml.dump(data));
      }

    } catch (error) {
      console.error('Error serving MCPs:', error);
      res.status(500).json({
        error: 'Failed to load MCPs data',
        message: error.message,
      });
    }
  });

  /**
   * Get Modes list
   * GET /api/marketplace/modes
   * Query parameters:
   *   - format: 'json' | 'yaml' (default: 'yaml')
   */
  router.get('/modes', async (req, res) => {
    try {
      const format = req.query.format || 'yaml';
      
      // Validate format parameter
      if (format !== 'json' && format !== 'yaml') {
        return res.status(400).json({
          error: 'Invalid format parameter. Must be "json" or "yaml"',
        });
      }

      // Load Modes data
      const data = await yamlLoader.loadFile(config.modesFilePath);
      
      // Validate data structure
      const validation = yamlLoader.validateData(data, 'modes');
      if (!validation.isValid) {
        console.error('Modes data validation failed:', validation.errors);
        return res.status(500).json({
          error: 'Invalid Modes data structure',
          details: validation.errors,
        });
      }

      // Return data in requested format
      if (format === 'json') {
        res.json(data);
      } else {
        res.set('Content-Type', 'application/x-yaml');
        res.send(yaml.dump(data));
      }

    } catch (error) {
      console.error('Error serving Modes:', error);
      res.status(500).json({
        error: 'Failed to load Modes data',
        message: error.message,
      });
    }
  });

  /**
   * Health check endpoint
   * GET /api/marketplace/health
   */
  router.get('/health', async (req, res) => {
    try {
      // Check if files are accessible
      const mcpsData = await yamlLoader.loadFile(config.mcpsFilePath);
      const modesData = await yamlLoader.loadFile(config.modesFilePath);

      const cacheStats = yamlLoader.getCacheStats();

      res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: config.nodeEnv,
        files: {
          mcps: {
            path: config.mcpsFilePath,
            itemCount: mcpsData.items ? mcpsData.items.length : 0,
          },
          modes: {
            path: config.modesFilePath,
            itemCount: modesData.items ? modesData.items.length : 0,
          },
        },
        cache: cacheStats,
      });

    } catch (error) {
      console.error('Health check failed:', error);
      res.status(503).json({
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        error: error.message,
      });
    }
  });

  /**
   * Get API information
   * GET /api/marketplace/info
   */
  router.get('/info', (req, res) => {
    res.json({
      name: 'Roo Code Marketplace API',
      version: '1.0.0',
      description: 'Lightweight RESTful API service for Roo Code extension marketplace data',
      endpoints: {
        mcps: '/api/marketplace/mcps',
        modes: '/api/marketplace/modes',
        health: '/api/marketplace/health',
        info: '/api/marketplace/info',
      },
      supportedFormats: ['json', 'yaml'],
      configuration: {
        port: config.port,
        mcpsFile: config.mcpsFilePath,
        modesFile: config.modesFilePath,
        environment: config.nodeEnv,
      },
    });
  });

  return router;
}

module.exports = createMarketplaceRoutes;
