import request from 'supertest';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'testSecret';

// 🔴 MUST be FIRST (before app import)
jest.mock('@services/secretSanta.service', () => ({
  getMySecretSanta: jest.fn(),
  setSecretSantaRevealedFlag: jest.fn(),
  getSecretSantaRevealedFlag: jest.fn(),
}));

import app from '../../../src/app';
import type { SecretSantaMember } from '@mytypes/admin';

const mockUser = {
  memberName: 'dancer',
  email: 'test@test.com',
  admin: false,
  groupID: 'testgroup',
};

const testToken = jwt.sign(mockUser, process.env.JWT_SECRET);

describe('Secret Santa Home Api', () => {
  const currentDate = new Date('2026-01-01T11:00:00.000Z');

  const member: SecretSantaMember = {
    memberName: 'Alice',
    email: 'test@test.com',
    groupID: 'testGroup',
    createdAt: currentDate.toISOString(),
    giftIdeas: [],
    exclusions: [],
    admin: false,
  };

  beforeEach(async () => {
    jest.useFakeTimers().setSystemTime(currentDate);

    // ✅ DYNAMIC import guarantees mock
    const service = await import('@services/secretSanta.service');

    (service.getMySecretSanta as jest.Mock).mockResolvedValue(member);
    (service.setSecretSantaRevealedFlag as jest.Mock).mockResolvedValue(
      undefined,
    );
    (service.getSecretSantaRevealedFlag as jest.Mock).mockResolvedValue({
      revealedStatus: false,
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  test('GET /api/reveal/:memberName/:groupID returns member', async () => {
    const response = await request(app.callback())
      .get('/api/reveal/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(member);
  });

  test('GET /api/reveal/:memberName/:groupID returns 404', async () => {
    const service = await import('@services/secretSanta.service');

    const error = Object.assign(
      new Error('Member testUser not found for group testGroup'),
      { status: 404 },
    );

    (service.getMySecretSanta as jest.Mock).mockRejectedValueOnce(error);

    const response = await request(app.callback())
      .get('/api/reveal/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      message: 'Member testUser not found for group testGroup',
    });
  });

  test('PUT /api/reveal/:memberName/:groupID/status returns 204', async () => {
    const response = await request(app.callback())
      .put('/api/reveal/testUser/testGroup/status')
      .set('Authorization', `Bearer ${testToken}`)
      .send({});

    expect(response.status).toBe(204);
  });

  test('GET /api/reveal/:memberName/:groupID/status returns revealed flag', async () => {
    const response = await request(app.callback())
      .get('/api/reveal/testUser/testGroup/status')
      .set('Authorization', `Bearer ${testToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ revealedStatus: false });
  });
});
