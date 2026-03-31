jest.mock('@adapters/dynamoAdapter', () => ({
  getItem: jest.fn(),
  updateItem: jest.fn(),
}));

import { getItem, updateItem } from '@adapters/dynamoAdapter';
import { GiftIdea } from '@mytypes/secretSanta';
import {
  updateExclusionForMemberRepo,
  addGiftIdeasForMemberRepo,
  getGiftIdeasForMemberRepo,
} from '@repositories/wishlist.repository';

describe('Wishlist Repository', () => {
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
  describe('addGiftIdeasForMemberRepo', () => {
    test('should add gift ideas', async () => {
      const response = await addGiftIdeasForMemberRepo({
        groupID: 'testGroup',
        memberName: 'testUser1',
        giftIdeas: [
          'laptop' as unknown as GiftIdea,
          'mobile' as unknown as GiftIdea,
          'book' as unknown as GiftIdea,
        ],
      });

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set giftIdeas = :gi, giftIdeasLastUpdated = :gilu',
        ExpressionAttributeValues: {
          ':gi': [
            'laptop' as unknown as GiftIdea,
            'mobile' as unknown as GiftIdea,
            'book' as unknown as GiftIdea,
          ],
          ':gilu': currentDate.toISOString(),
        },
      });
    });
  });

  describe('updateExclusionForMemberRepo', () => {
    test('should update exclusions', async () => {
      const response = await updateExclusionForMemberRepo({
        groupID: 'testGroup',
        memberName: 'testUser1',
        exclusions: ['testUser2'],
      });

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set exclusions = :ex, exclusionsLastUpdated = :elu',
        ExpressionAttributeValues: {
          ':ex': ['testUser2'],
          ':elu': currentDate.toISOString(),
        },
      });
    });
  });

  describe('getGiftIdeasForMemberRepo', () => {
    beforeEach(() => {
      (getItem as jest.Mock).mockResolvedValue({
        giftIdeas: ['Laptop', 'Mobile', 'Book'],
      });
    });

    test('should get giftIdeas for secret santa member', async () => {
      const response = await getGiftIdeasForMemberRepo(
        'testGroup',
        'testUser1',
      );

      expect(response).toEqual({
        giftIdeas: ['Laptop', 'Mobile', 'Book'],
      });
      expect(getItem).toHaveBeenCalledTimes(1);
      expect(getItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        ProjectionExpression: 'giftIdeas',
      });
    });
  });
});
