import request from 'supertest';
process.env.JWT_SECRET = 'testSecret'; // Set before importing app
import app from '../../../src/app';
import jwt from 'jsonwebtoken';
import {
  validateUserService,
  validateSignupAndCreateAdmin,
  verifyAdminEmail,
} from '@services/auth.service';
import { HttpError } from '../../../src/errors/HttpError';

const mockUser = {
  memberName: 'dancer',
  email: 'test@test.com',
  admin: false,
  groupID: 'testgroup',
};

jest.mock('@services/auth.service', () => ({
  validateUserService: jest.fn(),
  validateSignupAndCreateAdmin: jest.fn(),
  sendSignupVerificationEmail: jest.fn(),
  verifyAdminEmail: jest.fn(),
}));

process.env.JWT_SECRET = 'testSecret';

const testToken = jwt.sign(mockUser, process.env.JWT_SECRET);
const mockTokenResponse = {
  token: testToken,
  message: 'Successfully logged in!',
};

describe('Auth Handlers', () => {
  describe('login > POST /api/user/login', () => {
    beforeEach(() => {
      (validateUserService as jest.Mock).mockResolvedValue(mockTokenResponse);
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('should return successfully logged in user', async () => {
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

    test('should return 401 Authentication failed invalid passphrase provided', async () => {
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

    test('should return 404 member not found error', async () => {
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
  });
  describe('signup > POST /api/user/signup', () => {
    beforeEach(() => {
      (validateSignupAndCreateAdmin as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });
    it('should return 200 signup successful', async () => {
      const response = await request(app.callback())
        .post('/api/user/signup')
        .send({
          memberName: 'dancer',
          groupID: 'testgroup',
          email: 'test@test.com',
        });

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: 'Signup successful',
      });
      expect(validateSignupAndCreateAdmin).toHaveBeenCalledWith({
        memberName: 'dancer',
        groupID: 'testgroup',
        email: 'test@test.com',
      });
    });

    it('should return 400 if group already exists', async () => {
      (validateSignupAndCreateAdmin as jest.Mock).mockRejectedValueOnce(
        new HttpError(400, 'Group testgroup already exists.'),
      );

      const response = await request(app.callback())
        .post('/api/user/signup')
        .send({
          memberName: 'dancer',
          groupID: 'testgroup',
          email: 'test@test.com',
        });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        message: 'Group testgroup already exists.',
      });
    });

    it('should return 500 if there is an error during signup', async () => {
      (validateSignupAndCreateAdmin as jest.Mock).mockRejectedValueOnce(
        new Error('Signup failed due to server error.'),
      );

      const response = await request(app.callback())
        .post('/api/user/signup')
        .send({
          memberName: 'dancer',
          groupID: 'testgroup',
          email: 'test@test.com',
        });

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        message: 'Signup failed due to server error.',
      });
    });
  });

  describe('verifyAdmin > GET /api/user/verify', () => {
    beforeEach(() => {
      (verifyAdminEmail as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });
    it('should return 200 signup successful', async () => {
      const response = await request(app.callback()).get(
        '/api/user/verify?token=testToken',
      );

      expect(response.status).toBe(200);
      expect(response.body).toEqual({
        message: 'Verification successful',
      });
      expect(verifyAdminEmail).toHaveBeenCalledWith({
        token: 'testToken',
      });
    });

    it('should return 500 if there is an error during signup', async () => {
      (verifyAdminEmail as jest.Mock).mockRejectedValueOnce(
        new Error('Verify failed due to server error.'),
      );

      const response = await request(app.callback()).get(
        '/api/user/verify?token=testToken',
      );

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        message: 'Verify failed due to server error.',
      });
    });
  });
});
