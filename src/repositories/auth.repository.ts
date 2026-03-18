import { getItem, updateItem } from '@adapters/dynamoAdapter';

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
