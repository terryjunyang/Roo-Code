const path = require('path');

/**
 * Configuration management for the marketplace API
 */
class Config {
  constructor() {
    this.port = process.env.PORT || 3000;
    this.mcpsFilePath = process.env.MCPS_FILE_PATH || path.join(__dirname, '..', 'mcps.yml');
    this.modesFilePath = process.env.MODES_FILE_PATH || path.join(__dirname, '..', 'modes.yml');
    this.nodeEnv = process.env.NODE_ENV || 'development';
    this.enableCors = process.env.ENABLE_CORS !== 'false';
    this.enableCompression = process.env.ENABLE_COMPRESSION !== 'false';
    this.enableHelmet = process.env.ENABLE_HELMET !== 'false';
  }

  /**
   * Get all configuration as an object
   */
  getAll() {
    return {
      port: this.port,
      mcpsFilePath: this.mcpsFilePath,
      modesFilePath: this.modesFilePath,
      nodeEnv: this.nodeEnv,
      enableCors: this.enableCors,
      enableCompression: this.enableCompression,
      enableHelmet: this.enableHelmet,
    };
  }

  /**
   * Validate configuration
   */
  validate() {
    const errors = [];

    if (!this.port || isNaN(this.port) || this.port < 1 || this.port > 65535) {
      errors.push('PORT must be a valid port number between 1 and 65535');
    }

    if (!this.mcpsFilePath) {
      errors.push('MCPS_FILE_PATH must be specified');
    }

    if (!this.modesFilePath) {
      errors.push('MODES_FILE_PATH must be specified');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  /**
   * Log current configuration
   */
  log() {
    console.log('Configuration:');
    console.log(`  Port: ${this.port}`);
    console.log(`  MCPs File: ${this.mcpsFilePath}`);
    console.log(`  Modes File: ${this.modesFilePath}`);
    console.log(`  Environment: ${this.nodeEnv}`);
    console.log(`  CORS Enabled: ${this.enableCors}`);
    console.log(`  Compression Enabled: ${this.enableCompression}`);
    console.log(`  Helmet Enabled: ${this.enableHelmet}`);
  }
}

module.exports = new Config();
