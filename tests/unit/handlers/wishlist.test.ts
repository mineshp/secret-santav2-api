import request from 'supertest';
process.env.JWT_SECRET = 'testSecret'; // Set before importing app
import app from '../../../src/app';
import jwt from 'jsonwebtoken';
import { validateUserService } from '@services/auth.service';
import {
  getGiftIdeasForMember,
  addGiftIdeasForMember,
  updateExclusionForMember,
} from '@services/wishlist.service';

const mockGiftIdeas = ['New Laptop', 'Headphones', 'Smartwatch'];
const mockUser = {
  memberName: 'testUser',
  email: 'test@test.com',
  admin: false,
  groupID: 'testGroup',
};
const mockAdminUser = {
  memberName: 'testAdminUser',
  email: 'test@test.com',
  admin: true,
  groupID: 'testGroup',
};

jest.mock('@services/wishlist.service', () => ({
  getGiftIdeasForMember: jest.fn(),
  addGiftIdeasForMember: jest.fn(),
  updateExclusionForMember: jest.fn(),
}));

jest.mock('@services/auth.service', () => ({
  validateUserService: jest.fn(),
}));

const testToken = jwt.sign(mockUser, process.env.JWT_SECRET);
const testAdminToken = jwt.sign(mockAdminUser, process.env.JWT_SECRET);

beforeEach(() => {
  (validateUserService as jest.Mock).mockResolvedValue(mockUser);
});

describe('getGiftIdeas', () => {
  beforeEach(() => {
    (getGiftIdeasForMember as jest.Mock).mockResolvedValue(mockGiftIdeas);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('GET /api/giftIdeas/:memberName/:groupID should return giftideas', async () => {
    const response = await request(app.callback())
      .get('/api/giftIdeas/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(['New Laptop', 'Headphones', 'Smartwatch']);
  });
});

describe('addGiftIdeas', () => {
  beforeEach(() => {
    (addGiftIdeasForMember as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('PUT /api/giftIdeas/:memberName/:groupID should save giftideas', async () => {
    const response = await request(app.callback())
      .put('/api/giftIdeas/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`)
      .send({
        giftIdeas: ['New Laptop', 'Headphones', 'Smartwatch'],
      });

    expect(response.status).toBe(200);
  });

  test('PUT /api/giftIdeas/:memberName/:groupID should return 400 bad request if no giftideas are provided', async () => {
    const response = await request(app.callback())
      .put('/api/giftIdeas/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`);

    expect(response.status).toBe(400);
  });

  test('PUT /api/giftIdeas/:memberName/:groupID should return 400 bad request if giftideas are sent as empty array', async () => {
    const response = await request(app.callback())
      .put('/api/giftIdeas/testUser/testGroup')
      .set('Authorization', `Bearer ${testToken}`)
      .send({
        giftIdeas: [],
      });

    expect(response.status).toBe(400);
  });
});

describe('updateExclusions', () => {
  beforeEach(() => {
    (validateUserService as jest.Mock).mockResolvedValue(mockAdminUser);
    (updateExclusionForMember as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('PUT /api/exclusions/:memberName/:groupID should save exclusions', async () => {
    const response = await request(app.callback())
      .put('/api/exclusions/testUser/testGroup')
      .set('Authorization', `Bearer ${testAdminToken}`)
      .send({
        exclusions: ['testUser2', 'testUser3'],
      });

    expect(response.status).toBe(200);
  });

  test('PUT /api/exclusions/:memberName/:groupID should throw 401 Bad Request if exclusions are not provided', async () => {
    const response = await request(app.callback())
      .put('/api/exclusions/testUser/testGroup')
      .set('Authorization', `Bearer ${testAdminToken}`);

    expect(response.status).toBe(400);
  });

  test('PUT /api/exclusions/:memberName/:groupID should reset exlusions back to empty array if exclusions are empty', async () => {
    const response = await request(app.callback())
      .put('/api/exclusions/testUser/testGroup')
      .set('Authorization', `Bearer ${testAdminToken}`)
      .send({
        exclusions: [],
      });

    expect(response.status).toBe(200);
  });
});
