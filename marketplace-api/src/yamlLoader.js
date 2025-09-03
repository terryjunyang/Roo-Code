const fs = require('fs').promises;
const yaml = require('js-yaml');

/**
 * YAML file loader with caching and error handling
 */
class YamlLoader {
  constructor() {
    this.cache = new Map();
    this.lastModified = new Map();
  }

  /**
   * Load and parse YAML file
   * @param {string} filePath - Path to the YAML file
   * @param {boolean} useCache - Whether to use cached version if available
   * @returns {Promise<Object>} Parsed YAML data
   */
  async loadFile(filePath, useCache = true) {
    try {
      // Check if file exists
      await fs.access(filePath);
      
      // Get file stats
      const stats = await fs.stat(filePath);
      const lastModified = stats.mtime.getTime();
      
      // Check cache if enabled
      if (useCache && this.cache.has(filePath)) {
        const cachedModified = this.lastModified.get(filePath);
        if (cachedModified && cachedModified >= lastModified) {
          console.log(`Using cached data for: ${filePath}`);
          return this.cache.get(filePath);
        }
      }

      // Read and parse file
      console.log(`Loading YAML file: ${filePath}`);
      const fileContent = await fs.readFile(filePath, 'utf8');
      
      if (!fileContent.trim()) {
        console.warn(`Warning: File is empty: ${filePath}`);
        return { items: [] };
      }

      const parsedData = yaml.load(fileContent);
      
      // Validate structure
      if (!parsedData || typeof parsedData !== 'object') {
        throw new Error('Invalid YAML structure: root must be an object');
      }

      if (!parsedData.items || !Array.isArray(parsedData.items)) {
        console.warn(`Warning: No 'items' array found in ${filePath}, using empty array`);
        parsedData.items = [];
      }

      // Update cache
      this.cache.set(filePath, parsedData);
      this.lastModified.set(filePath, lastModified);

      console.log(`Successfully loaded ${parsedData.items.length} items from: ${filePath}`);
      return parsedData;

    } catch (error) {
      console.error(`Error loading YAML file ${filePath}:`, error.message);
      
      // Return cached version if available
      if (this.cache.has(filePath)) {
        console.log(`Returning cached data due to error: ${filePath}`);
        return this.cache.get(filePath);
      }

      // Return empty structure as fallback
      return { items: [] };
    }
  }

  /**
   * Clear cache for a specific file
   * @param {string} filePath - Path to the file
   */
  clearCache(filePath) {
    this.cache.delete(filePath);
    this.lastModified.delete(filePath);
    console.log(`Cache cleared for: ${filePath}`);
  }

  /**
   * Clear all cache
   */
  clearAllCache() {
    this.cache.clear();
    this.lastModified.clear();
    console.log('All cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return {
      cachedFiles: Array.from(this.cache.keys()),
      cacheSize: this.cache.size,
    };
  }

  /**
   * Validate YAML data structure
   * @param {Object} data - Parsed YAML data
   * @param {string} type - Type of data ('mcps' or 'modes')
   * @returns {Object} Validation result
   */
  validateData(data, type) {
    const errors = [];

    if (!data || typeof data !== 'object') {
      errors.push('Data must be an object');
      return { isValid: false, errors };
    }

    if (!data.items || !Array.isArray(data.items)) {
      errors.push('Data must contain an "items" array');
      return { isValid: false, errors };
    }

    // Validate each item
    data.items.forEach((item, index) => {
      if (!item || typeof item !== 'object') {
        errors.push(`Item ${index} must be an object`);
        return;
      }

      // Common required fields
      if (!item.id || typeof item.id !== 'string') {
        errors.push(`Item ${index} must have a valid "id" string`);
      }

      if (!item.name || typeof item.name !== 'string') {
        errors.push(`Item ${index} must have a valid "name" string`);
      }

      if (!item.description || typeof item.description !== 'string') {
        errors.push(`Item ${index} must have a valid "description" string`);
      }

      // Type-specific validation
      if (type === 'mcps') {
        if (!item.url || typeof item.url !== 'string') {
          errors.push(`MCP item ${index} must have a valid "url" string`);
        }
      }

      if (!item.content) {
        errors.push(`Item ${index} must have "content"`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}

module.exports = YamlLoader;
