jest.mock('@adapters/dynamoAdapter', () => ({
  getItem: jest.fn(),
  updateItem: jest.fn(),
}));

import { getItem, updateItem } from '@adapters/dynamoAdapter';
import {
  getSecretSantaByKey,
  getSecretSantaRevealedFlagRepo,
  setSecretSantaRevealedFlagRepo,
} from '@repositories/secretSanta.repository';

describe('Secret Santa Repository', () => {
  const currentDate = new Date('2026-01-01T11:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
    (updateItem as jest.Mock).mockResolvedValue({});
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    jest.useRealTimers();
  });
  describe('getSecretSantaByKey', () => {
    beforeEach(() => {
      (getItem as jest.Mock).mockResolvedValue({
        memberName: 'testUser1',
        email: 'testUser1@test.com',
        groupID: 'testGroup',
        createdAt: currentDate.toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: false,
      });
    });
    test('should get secret santa member', async () => {
      const response = await getSecretSantaByKey('testGroup', 'testUser1');

      expect(response).toEqual({
        memberName: 'testUser1',
        email: 'testUser1@test.com',
        groupID: 'testGroup',
        createdAt: currentDate.toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: false,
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
  });

  describe('setSecretSantaRevealedFlagRepo', () => {
    beforeEach(() => {
      (getItem as jest.Mock).mockResolvedValue({
        memberName: 'testUser1',
        email: 'testUser1@test.com',
        groupID: 'testGroup',
        createdAt: currentDate.toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: false,
      });
    });
    test('should set the secret santa revealed flag', async () => {
      const response = await setSecretSantaRevealedFlagRepo(
        'testUser1',
        'testGroup',
      );

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set revealedStatus = :ssr',
        ExpressionAttributeValues: {
          ':ssr': true,
        },
        ConditionExpression:
          'attribute_exists(groupID) AND attribute_exists(memberName)',
      });
    });
  });

  describe('getSecretSantaRevealedFlagRepo', () => {
    beforeEach(() => {
      (getItem as jest.Mock).mockResolvedValue({
        revealedStatus: true,
      });
    });
    test('should get revealed secret santa status for a member', async () => {
      const response = await getSecretSantaRevealedFlagRepo(
        'testGroup',
        'testUser1',
      );

      expect(response).toEqual({
        revealedStatus: true,
      });
      expect(getItem).toHaveBeenCalledTimes(1);
      expect(getItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        ProjectionExpression: 'revealedStatus',
      });
    });
  });
});
