import {
  getItem,
  queryItems,
  updateItem,
  putItem,
  deleteMultiple,
} from '@adapters/dynamoAdapter';
import {
  SecretSantaGroup,
  SecretSantaMemberWithAuth,
  GroupMemberWithPassphrase,
} from '@mytypes/admin';

const TABLE_NAME = process.env.SECRET_SANTA_TABLE || 'secret-santa-dev';

export const setDrawnSecretSantaForMembersRepo = async (
  members: Array<{ memberName: string; secretSanta: string }>,
  groupID: string,
) =>
  Promise.all(
    members.map(({ memberName, secretSanta }) => {
      const encodedSecretSanta = Buffer.from(secretSanta).toString('base64');

      return updateItem({
        TableName: TABLE_NAME,
        Key: {
          memberName,
          groupID,
        },
        UpdateExpression: 'set secretSanta = :santa',
        ExpressionAttributeValues: {
          ':santa': encodedSecretSanta,
        },
      });
    }),
  );

export const setEmailSentRepo = async (memberName: string, groupID: string) =>
  updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    UpdateExpression: 'set emailSentLastUpdated = :eslu',
    ExpressionAttributeValues: {
      ':eslu': new Date().toISOString(),
    },
  });

export const setupSecretSantaGroupRepo = async ({
  members,
}: {
  members: SecretSantaMemberWithAuth[];
}) =>
  Promise.all(
    members.map((member) =>
      putItem({
        TableName: TABLE_NAME,
        Item: { ...member },
      }),
    ),
  );

export const getMembersFromGroupIDRepo = async (
  groupID: string,
  // TODO" is the return type correct
): Promise<SecretSantaMemberWithAuth[]> => {
  return queryItems({
    TableName: TABLE_NAME,
    IndexName: 'groupID-index',
    KeyConditionExpression: 'groupID = :groupID',
    ExpressionAttributeValues: {
      ':groupID': groupID,
    },
  });
};

export const resetMemberRepo = async (memberName: string, groupID: string) =>
  updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName: memberName,
      groupID: groupID,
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

export const removeSecretSantaGroupRepo = async (
  membersToDelete: SecretSantaGroup[],
) => {
  return deleteMultiple(TABLE_NAME, [...membersToDelete]);
};

export const getMemberWithSecretPassphraseRepo = async (
  memberName: string,
  groupID: string,
): Promise<GroupMemberWithPassphrase | undefined> => {
  return getItem({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    ProjectionExpression: 'memberName,secretPassphrase,email',
  });
};
