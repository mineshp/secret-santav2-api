import { getItem, updateItem } from '@adapters/dynamoAdapter';
import { SecretSantaMember } from '@mytypes/admin';

const TABLE_NAME = process.env.SECRET_SANTA_TABLE || 'secret-santa-dev';

export async function getSecretSantaByKey(
  groupID: string,
  memberName: string,
): Promise<SecretSantaMember | undefined> {
  return getItem<SecretSantaMember>({
    TableName: TABLE_NAME,
    Key: { groupID, memberName },
  });
}

export async function setSecretSantaRevealedFlagRepo(
  memberName: string,
  groupID: string,
): Promise<void | undefined> {
  return updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    UpdateExpression: 'set revealedStatus = :ssr',
    ExpressionAttributeValues: {
      ':ssr': true,
    },
    ConditionExpression:
      'attribute_exists(groupID) AND attribute_exists(memberName)',
  });
}

export const getSecretSantaRevealedFlagRepo = async (
  groupID: string,
  memberName: string,
) => {
  return getItem<{ revealedStatus: boolean }>({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    ProjectionExpression: 'revealedStatus',
  });
};
