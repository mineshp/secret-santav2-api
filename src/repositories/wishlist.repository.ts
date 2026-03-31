import { getItem, updateItem } from '@adapters/dynamoAdapter';
import { GiftIdea } from '@mytypes/secretSanta';

const TABLE_NAME = process.env.SECRET_SANTA_TABLE || 'secret-santa-dev';

export async function addGiftIdeasForMemberRepo({
  memberName,
  groupID,
  giftIdeas,
}: {
  memberName: string;
  groupID: string;
  giftIdeas: GiftIdea[];
}): Promise<void> {
  return updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    UpdateExpression: 'set giftIdeas = :gi, giftIdeasLastUpdated = :gilu',
    ExpressionAttributeValues: {
      ':gi': giftIdeas,
      ':gilu': new Date().toISOString(),
    },
  });
}

export async function updateExclusionForMemberRepo({
  memberName,
  groupID,
  exclusions,
}: {
  memberName: string;
  groupID: string;
  exclusions: string[];
}): Promise<void> {
  console.log('Updating exclusions for member:', {
    memberName,
    groupID,
    exclusions,
  });
  return updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName,
      groupID,
    },
    UpdateExpression: 'set exclusions = :ex, exclusionsLastUpdated = :elu',
    ExpressionAttributeValues: {
      ':ex': exclusions,
      ':elu': new Date().toISOString(),
    },
  });
}

export async function getGiftIdeasForMemberRepo(
  groupID: string,
  memberName: string,
): Promise<GiftIdea[] | undefined> {
  return getItem<GiftIdea[]>({
    TableName: TABLE_NAME,
    Key: { groupID, memberName },
    ProjectionExpression: 'giftIdeas',
  });
}
