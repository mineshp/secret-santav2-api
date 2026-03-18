jest.mock('@repositories/auth.repository', () => ({
  validateUserRepo: jest.fn(),
  setLoggedInTimestampRepo: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

process.env.JWT_SECRET = 'testSecret';

import jwt from 'jsonwebtoken';
import {
  validateUserRepo,
  setLoggedInTimestampRepo,
} from '@repositories/auth.repository';
import { validateUserService } from '@services/auth.service';

describe('Auth Service', () => {
  describe('service > validateUserService', () => {
    const authUser = {
      memberName: 'testUser',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      email: 'testUser@test.com',
      admin: false,
    };

    beforeEach(async () => {
      (validateUserRepo as jest.Mock).mockResolvedValue(authUser);
      (setLoggedInTimestampRepo as jest.Mock).mockResolvedValue({});
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('should successfully validate user', async () => {
      const tokenResponse = await validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      });

      expect(setLoggedInTimestampRepo).toHaveBeenCalledWith({
        memberName: 'testUser',
        groupID: 'testGroup',
      });

      expect(jwt.sign).toHaveBeenCalledWith(
        {
          memberName: 'testUser',
          groupID: 'testGroup',
          email: 'testUser@test.com',
          admin: false,
        },
        'testSecret',
        { expiresIn: '40d' },
      );

      expect(tokenResponse).toEqual({
        token: 'mock-jwt-token',
        message: 'Successfully logged in!',
      });
    });
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue(undefined);

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 404,
      message: `User testUser for group testGroup not found.`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue(undefined);

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 404,
      message: `User testUser for group testGroup not found.`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue({
      memberName: 'testUser',
      groupID: 'testGroup',
      secretPassphrase: 'robin',
      email: 'testUser@test.com',
      admin: false,
    });

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 401,
      message: `Invalid passphrase provided`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });
});
