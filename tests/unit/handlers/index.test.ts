import request from 'supertest';
process.env.JWT_SECRET = 'testSecret'; // Set before importing app
import app from '../../../src/app';
import { showRandomSantaQuotes, getHealthCheck } from '@services/index.service';

jest.mock('@services/index.service', () => ({
  showRandomSantaQuotes: jest.fn(),
  getHealthCheck: jest.fn(),
}));

beforeEach(() => {
  (showRandomSantaQuotes as jest.Mock).mockResolvedValue([
    'Ho Ho Ho! Merry Christmas!',
  ]);
  (getHealthCheck as jest.Mock).mockResolvedValue({ status: 'ok' });
});

test('GET /api/health should return status ok', async () => {
  const response = await request(app.callback()).get('/api/health');
  expect(response.status).toBe(200);
  expect(response.body).toEqual({ status: 'ok' });
});

test('GET /api/displayQuotes should return a random santa quote', async () => {
  const response = await request(app.callback()).get('/api/displayQuotes');
  expect(response.status).toBe(200);
  expect(response.body).toEqual(['Ho Ho Ho! Merry Christmas!']);
});
