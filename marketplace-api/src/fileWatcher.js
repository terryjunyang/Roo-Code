const chokidar = require('chokidar');
const path = require('path');

/**
 * File watcher for hot reloading YAML configuration files
 */
class FileWatcher {
  constructor(yamlLoader) {
    this.yamlLoader = yamlLoader;
    this.watchers = new Map();
    this.callbacks = new Map();
  }

  /**
   * Start watching a file for changes
   * @param {string} filePath - Path to the file to watch
   * @param {Function} callback - Callback function to execute on file change
   */
  watchFile(filePath, callback) {
    if (this.watchers.has(filePath)) {
      console.log(`Already watching file: ${filePath}`);
      return;
    }

    console.log(`Starting to watch file: ${filePath}`);

    const watcher = chokidar.watch(filePath, {
      persistent: true,
      ignoreInitial: true,
      usePolling: false,
      interval: 1000,
      binaryInterval: 1000,
    });

    // Store callback for this file
    this.callbacks.set(filePath, callback);

    watcher
      .on('change', (changedPath) => {
        console.log(`File changed: ${changedPath}`);
        this.handleFileChange(filePath);
      })
      .on('unlink', (deletedPath) => {
        console.log(`File deleted: ${deletedPath}`);
        this.handleFileChange(filePath);
      })
      .on('add', (addedPath) => {
        console.log(`File added: ${addedPath}`);
        this.handleFileChange(filePath);
      })
      .on('error', (error) => {
        console.error(`Watcher error for ${filePath}:`, error);
      });

    this.watchers.set(filePath, watcher);
  }

  /**
   * Handle file change event
   * @param {string} filePath - Path to the changed file
   */
  async handleFileChange(filePath) {
    try {
      // Clear cache for the changed file
      this.yamlLoader.clearCache(filePath);

      // Execute callback if available
      const callback = this.callbacks.get(filePath);
      if (callback && typeof callback === 'function') {
        await callback(filePath);
      }

      console.log(`Successfully processed file change: ${filePath}`);
    } catch (error) {
      console.error(`Error handling file change for ${filePath}:`, error);
    }
  }

  /**
   * Stop watching a specific file
   * @param {string} filePath - Path to the file to stop watching
   */
  async stopWatching(filePath) {
    const watcher = this.watchers.get(filePath);
    if (watcher) {
      await watcher.close();
      this.watchers.delete(filePath);
      this.callbacks.delete(filePath);
      console.log(`Stopped watching file: ${filePath}`);
    }
  }

  /**
   * Stop watching all files
   */
  async stopAll() {
    console.log('Stopping all file watchers...');
    
    const closePromises = Array.from(this.watchers.values()).map(watcher => watcher.close());
    await Promise.all(closePromises);
    
    this.watchers.clear();
    this.callbacks.clear();
    
    console.log('All file watchers stopped');
  }

  /**
   * Get information about currently watched files
   */
  getWatchedFiles() {
    return Array.from(this.watchers.keys());
  }

  /**
   * Check if a file is being watched
   * @param {string} filePath - Path to check
   * @returns {boolean} True if file is being watched
   */
  isWatching(filePath) {
    return this.watchers.has(filePath);
  }

  /**
   * Get watcher statistics
   */
  getStats() {
    return {
      watchedFiles: this.getWatchedFiles(),
      watcherCount: this.watchers.size,
    };
  }
}

module.exports = FileWatcher;
