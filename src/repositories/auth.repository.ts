import {
  getItem,
  putItem,
  queryItems,
  updateItem,
} from '@adapters/dynamoAdapter';
import { GroupMemberWithAuthAndToken } from '@mytypes/admin';

const TABLE_NAME = process.env.SECRET_SANTA_TABLE || 'secret-santa-dev';

export interface ValidateUserInput {
  TableName: string;
  memberName: string;
  groupID: string;
  passphrase: string;
}

export interface AuthUser {
  memberName: string;
  groupID: string;
  secretPassphrase: string;
  email?: string;
  admin?: boolean;
}

export async function validateUserRepo(input: {
  memberName: string;
  groupID: string;
  passphrase: string;
}): Promise<AuthUser | undefined> {
  const user = await getItem<AuthUser>({
    TableName: TABLE_NAME,
    Key: {
      memberName: input.memberName,
      groupID: input.groupID,
    },
  });

  return user;
}

export async function setLoggedInTimestampRepo(input: {
  memberName: string;
  groupID: string;
}) {
  return updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName: input.memberName,
      groupID: input.groupID,
    },
    UpdateExpression: 'set lastLoggedIn = :loggedIn',
    ExpressionAttributeValues: {
      ':loggedIn': new Date().toISOString(),
    },
  });
}

export async function setupAdminUserRepo(input: {
  memberName: string;
  groupID: string;
  email: string;
  secretPassphrase: string;
  verificationToken: string;
  verificationExpires: string;
}) {
  return putItem({
    TableName: TABLE_NAME,
    Item: {
      memberName: input.memberName,
      groupID: input.groupID,
      email: input.email,
      admin: true,
      secretPassphrase: input.secretPassphrase,
      accountStatus: 'PENDING',
      verificationToken: input.verificationToken,
      verificationExpires: input.verificationExpires,
    },
  });
}

export async function findUserByVerificationTokenRepo(input: {
  verificationToken: string;
}): Promise<GroupMemberWithAuthAndToken[]> {
  return queryItems({
    TableName: TABLE_NAME,
    IndexName: 'verificationToken-index',
    KeyConditionExpression: 'verificationToken = :verificationToken',
    ExpressionAttributeValues: {
      ':verificationToken': input.verificationToken,
    },
    ProjectionExpression:
      'memberName,groupID,email,verificationToken,verificationExpires',
  });
}

export async function markUserAsVerifiedRepo(input: {
  memberName: string;
  groupID: string;
  email: string;
}) {
  return updateItem({
    TableName: TABLE_NAME,
    Key: {
      memberName: input.memberName,
      groupID: input.groupID,
    },
    UpdateExpression:
      'set accountStatus = :accountStatus, verificationToken = :verificationToken, verificationExpires = :verificationExpires',
    ExpressionAttributeValues: {
      ':accountStatus': 'VERIFIED',
      ':verificationToken': null,
      ':verificationExpires': null,
    },
  });
}
