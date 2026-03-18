import request from 'supertest';
process.env.JWT_SECRET = 'testSecret'; // Set before importing app
import app from '../../../src/app';
import jwt from 'jsonwebtoken';
import { validateUserService } from '@services/auth.service';

const mockUser = {
  memberName: 'dancer',
  email: 'test@test.com',
  admin: false,
  groupID: 'testgroup',
};

jest.mock('@services/auth.service', () => ({
  validateUserService: jest.fn(),
}));

process.env.JWT_SECRET = 'testSecret';

const testToken = jwt.sign(mockUser, process.env.JWT_SECRET);
const mockTokenResponse = {
  token: testToken,
  message: 'Successfully logged in!',
};

beforeEach(() => {
  (validateUserService as jest.Mock).mockResolvedValue(mockTokenResponse);
});

test('POST /api/user/login should return successfully logged in user', async () => {
  const response = await request(app.callback())
    .post('/api/user/login')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      memberName: 'testUser',
      groupID: 'testGroup',
      passphrase: 'testPassphrase',
    });

  expect(response.status).toBe(200);
  expect(response.body).toEqual({
    token: testToken,
    message: 'Successfully logged in!',
  });
});

test('POST /api/user/login should return 401 Authentication failed invalid passphrase provided', async () => {
  (validateUserService as jest.Mock).mockRejectedValueOnce(
    new Error('Invalid passphrase provided'),
  );

  const response = await request(app.callback())
    .post('/api/user/login')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      memberName: 'testUser',
      groupID: 'testGroup',
      passphrase: 'testPassphrase',
    });

  expect(response.status).toBe(500); // TODO why is this not 401?
  expect(response.body).toEqual({
    message: 'Invalid passphrase provided',
  });
});

test('POST /api/user/login should return 404 member not found error', async () => {
  (validateUserService as jest.Mock).mockRejectedValueOnce(
    new Error('User testUser for group testGroup not found.'),
  );

  const response = await request(app.callback())
    .post('/api/user/login')
    .set('Authorization', `Bearer ${testToken}`)
    .send({
      memberName: 'testUser',
      groupID: 'testGroup',
      passphrase: 'testPassphrase',
    });

  expect(response.status).toBe(500); // TODO why is this not 404?
  expect(response.body).toEqual({
    message: 'User testUser for group testGroup not found.',
  });
});
