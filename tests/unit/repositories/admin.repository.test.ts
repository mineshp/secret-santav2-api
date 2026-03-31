jest.mock('@adapters/dynamoAdapter', () => ({
  getItem: jest.fn(),
  queryItems: jest.fn(),
  updateItem: jest.fn(),
  putItem: jest.fn(),
  deleteMultiple: jest.fn(),
}));

import { DynamoDB } from 'aws-sdk';
import {
  getItem,
  queryItems,
  updateItem,
  putItem,
  deleteMultiple,
} from '@adapters/dynamoAdapter';
import { Member, SecretSantaMemberWithAuth } from '@mytypes/admin';

import {
  getMembersFromGroupIDRepo,
  getMemberWithSecretPassphraseRepo,
  removeSecretSantaGroupRepo,
  resetMemberRepo,
  setDrawnSecretSantaForMembersRepo,
  setEmailSentRepo,
  setupSecretSantaGroupRepo,
} from '@repositories/admin.repository';
import { stat } from 'node:fs';

describe('Admin Repository', () => {
  const currentDate = new Date('2026-01-01T11:00:00.000Z');
  const getMembersItems = [
    {
      memberName: 'testUser1',
      email: 'testUser1@test.com',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      createdAt: currentDate.toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: true,
    },
    {
      memberName: 'testUser2',
      email: 'testUser2@test.com',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      createdAt: currentDate.toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
    },
  ];

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
    (updateItem as jest.Mock).mockResolvedValue({});
    (putItem as jest.Mock).mockResolvedValue({});
    (queryItems as jest.Mock).mockResolvedValue(getMembersItems);
    (deleteMultiple as jest.Mock).mockResolvedValue(undefined);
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

  describe('repositories > admin', () => {
    const drawResults = [
      {
        memberName: 'testUser1',
        secretSanta: 'testUser2',
      },
      {
        memberName: 'testUser2',
        secretSanta: 'testUser1',
      },
    ];

    const membersToDelete = [
      {
        memberName: 'testUser1',
        groupID: 'testGroup',
      },
      {
        memberName: 'testUser2',
        groupID: 'testGroup',
      },
    ];
    const membersInGroupWithAuth: SecretSantaMemberWithAuth[] = [
      {
        memberName: 'testUser1',
        email: 'testUser1@test.com',
        groupID: 'testGroup',
        secretPassphrase: 'holly',
        createdAt: currentDate.toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: true,
        accountStatus: 'AUTO_VERIFIED',
      },
      {
        memberName: 'testUser2',
        email: 'testUser2@test.com',
        groupID: 'testGroup',
        secretPassphrase: 'holly',
        createdAt: currentDate.toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: false,
        accountStatus: 'AUTO_VERIFIED',
      },
    ];
    test('should set secret santa drawn members', async () => {
      const response = await setDrawnSecretSantaForMembersRepo(
        drawResults,
        'testGroup',
      );

      expect(response).toEqual([{}, {}]);
      expect(updateItem).toHaveBeenCalledTimes(2);
      expect(updateItem).toHaveBeenNthCalledWith(1, {
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set secretSanta = :santa',
        ExpressionAttributeValues: {
          ':santa': 'dGVzdFVzZXIy',
        },
      });

      expect(updateItem).toHaveBeenNthCalledWith(2, {
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser2',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set secretSanta = :santa',
        ExpressionAttributeValues: {
          ':santa': 'dGVzdFVzZXIx',
        },
      });
    });

    test('should setup secret santa group', async () => {
      const response = await setupSecretSantaGroupRepo({
        members: membersInGroupWithAuth,
      });

      expect(response).toEqual([{}, {}]);
      expect(putItem).toHaveBeenCalledTimes(2);
      expect(putItem).toHaveBeenNthCalledWith(1, {
        TableName: 'secret-santa-dev',
        Item: {
          memberName: 'testUser1',
          email: 'testUser1@test.com',
          groupID: 'testGroup',
          secretPassphrase: 'holly',
          createdAt: currentDate.toISOString(),
          giftIdeas: [],
          exclusions: [],
          accountStatus: 'AUTO_VERIFIED',
          admin: true,
        },
      });

      expect(putItem).toHaveBeenNthCalledWith(2, {
        TableName: 'secret-santa-dev',
        Item: {
          memberName: 'testUser2',
          email: 'testUser2@test.com',
          groupID: 'testGroup',
          secretPassphrase: 'holly',
          createdAt: currentDate.toISOString(),
          giftIdeas: [],
          exclusions: [],
          accountStatus: 'AUTO_VERIFIED',
          admin: false,
        },
      });
    });

    test('should get members from secret santa group', async () => {
      const response = await getMembersFromGroupIDRepo('testGroup');

      expect(response).toEqual(getMembersItems);
      expect(queryItems).toHaveBeenCalledTimes(1);
      expect(queryItems).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        IndexName: 'groupID-index',
        KeyConditionExpression: 'groupID = :groupID',
        ExpressionAttributeValues: {
          ':groupID': 'testGroup',
        },
      });
    });

    test('should remove members from secret santa group', async () => {
      const response = await removeSecretSantaGroupRepo(membersToDelete);

      expect(response).toEqual(undefined);
      expect(deleteMultiple).toHaveBeenCalledTimes(1);
      expect(deleteMultiple).toHaveBeenCalledWith('secret-santa-dev', [
        ...membersToDelete,
      ]);
    });

    test('should get member and their secret passphrase from secret santa group', async () => {
      const response = await getMemberWithSecretPassphraseRepo(
        'testUser1',
        'testGroup',
      );

      expect(response).toEqual({
        memberName: 'testUser1',
        secretPassphrase: 'berry',
        email: 'testUser1@test.com',
      });
      expect(getItem).toHaveBeenCalledTimes(1);
      expect(getItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        ProjectionExpression: 'memberName,secretPassphrase,email',
      });
    });

    test('should update the emailSentLastUpdated date', async () => {
      const response = await setEmailSentRepo('testUser1', 'testGroup');

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression: 'set emailSentLastUpdated = :eslu',
        ExpressionAttributeValues: {
          ':eslu': currentDate.toISOString(),
        },
      });
    });

    test('should reset the admin member', async () => {
      const response = await resetMemberRepo('testUser1', 'testGroup');

      expect(response).toEqual({});
      expect(updateItem).toHaveBeenCalledTimes(1);
      expect(updateItem).toHaveBeenCalledWith({
        TableName: 'secret-santa-dev',
        Key: {
          memberName: 'testUser1',
          groupID: 'testGroup',
        },
        UpdateExpression:
          'set emailSentLastUpdated = :eslu, giftIdeas = :giftIdeas, exclusions = :exclusions, exclusionsLastUpdated = :exclusionsLastUpdated, secretSanta = :secretSanta',
        ExpressionAttributeValues: {
          ':eslu': null,
          ':giftIdeas': [],
          ':exclusions': [],
          ':exclusionsLastUpdated': null,
          ':secretSanta': null,
        },
      });
    });
  });
});
