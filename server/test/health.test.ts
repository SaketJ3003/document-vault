import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { startTestApp } from './test-app.js';

describe('health', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await startTestApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('says the server is running, without signing in', async () => {
    const response = await request(app.getHttpServer()).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('answers an unknown API address with a JSON 404, not the React page', async () => {
    const response = await request(app.getHttpServer()).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.statusCode).toBe(404);
  });
});
