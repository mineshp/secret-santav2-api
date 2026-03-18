jest.mock('@adapters/dynamoAdapter', () => ({
  getItem: jest.fn(),
  updateItem: jest.fn(),
}));

import { getItem, updateItem } from '@adapters/dynamoAdapter';
import {
  setLoggedInTimestampRepo,
  validateUserRepo,
} from '@repositories/auth.repository';

describe('Auth Repository', () => {
  const currentDate = new Date('2026-01-01T11:00:00.000Z');
  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
    (updateItem as jest.Mock).mockResolvedValue({});
    (getItem as jest.Mock).mockResolvedValue({
      memberName: 'testUser1',
      secretPassphrase: 'berry',
      email: 'testUser1@test.com',
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    jest.useRealTimers();
  });
  describe('repositories > auth', () => {
    test('validateUserRepo > should validate a user for authentication and return user when found', async () => {
      const response = await validateUserRepo({
        memberName: 'testUser1',
        groupID: 'testGroup',
        passphrase: 'berry',
      });

      expect(response).toEqual({
        email: 'testUser1@test.com',
        memberName: 'testUser1',
        secretPassphrase: 'berry',
      });
      expect(getItem).toHaveBeenCalledTimes(1);
      expect(getItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
      });
    });

    test('validateUserRepo > should validate a user for authentication and return undefined when not found', async () => {
      (getItem as jest.Mock).mockResolvedValueOnce(undefined);
      const response = await validateUserRepo({
        memberName: 'testUser1',
        groupID: 'testGroup',
        passphrase: 'berry',
      });

      expect(response).toEqual(undefined);
      expect(getItem).toHaveBeenCalledTimes(1);
      expect(getItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
      });
    });

    test('setLoggedInTimestampRepo > should update the logged in timestamp of a valid user', async () => {
      const response = await setLoggedInTimestampRepo({
        memberName: 'testUser1',
        groupID: 'testGroup',
      });

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set lastLoggedIn = :loggedIn',
        ExpressionAttributeValues: {
          ':loggedIn': new Date().toISOString(),
        },
      });
    });
  });
});
