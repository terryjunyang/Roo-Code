const request = require('supertest');
const MarketplaceServer = require('../src/server');

describe('Marketplace API', () => {
  let server;
  let app;

  beforeAll(async () => {
    server = new MarketplaceServer();
    await server.initialize();
    app = server.app;
  });

  afterAll(async () => {
    if (server) {
      await server.stop();
    }
  });

  describe('GET /', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/')
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Roo Code Marketplace API');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('status', 'running');
      expect(response.body).toHaveProperty('endpoints');
    });
  });

  describe('GET /api/marketplace/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/marketplace/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('uptime');
      expect(response.body).toHaveProperty('files');
      expect(response.body.files).toHaveProperty('mcps');
      expect(response.body.files).toHaveProperty('modes');
    });
  });

  describe('GET /api/marketplace/info', () => {
    it('should return API information', async () => {
      const response = await request(app)
        .get('/api/marketplace/info')
        .expect(200);

      expect(response.body).toHaveProperty('name', 'Roo Code Marketplace API');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('endpoints');
      expect(response.body).toHaveProperty('supportedFormats');
      expect(response.body.supportedFormats).toContain('json');
      expect(response.body.supportedFormats).toContain('yaml');
    });
  });

  describe('GET /api/marketplace/mcps', () => {
    it('should return MCPs in YAML format by default', async () => {
      const response = await request(app)
        .get('/api/marketplace/mcps')
        .expect(200);

      expect(response.headers['content-type']).toContain('application/x-yaml');
      expect(response.text).toContain('items:');
    });

    it('should return MCPs in JSON format when requested', async () => {
      const response = await request(app)
        .get('/api/marketplace/mcps?format=json')
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('should return error for invalid format', async () => {
      const response = await request(app)
        .get('/api/marketplace/mcps?format=xml')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /api/marketplace/modes', () => {
    it('should return Modes in YAML format by default', async () => {
      const response = await request(app)
        .get('/api/marketplace/modes')
        .expect(200);

      expect(response.headers['content-type']).toContain('application/x-yaml');
      expect(response.text).toContain('items:');
    });

    it('should return Modes in JSON format when requested', async () => {
      const response = await request(app)
        .get('/api/marketplace/modes?format=json')
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
      expect(response.body).toHaveProperty('items');
      expect(Array.isArray(response.body.items)).toBe(true);
    });

    it('should return error for invalid format', async () => {
      const response = await request(app)
        .get('/api/marketplace/modes?format=xml')
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /unknown-route', () => {
    it('should return 404 for unknown routes', async () => {
      const response = await request(app)
        .get('/unknown-route')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Not Found');
      expect(response.body).toHaveProperty('availableEndpoints');
    });
  });
});
