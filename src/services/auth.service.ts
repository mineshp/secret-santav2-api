import { sign } from 'jsonwebtoken';

import {
  setLoggedInTimestampRepo,
  validateUserRepo,
} from '@repositories/auth.repository';

import { HttpError } from '../errors/HttpError';

const TOKEN_EXPIRY = '40d';

interface ValidateUserServiceInput {
  memberName: string;
  groupID: string;
  passphrase: string;
}

const isPassphraseValid = (
  passphraseInDB: string,
  userEnteredPassphrase: string,
): boolean => passphraseInDB === userEnteredPassphrase;

export async function validateUserService(input: ValidateUserServiceInput) {
  const user = await validateUserRepo({
    ...input,
  });

  if (!user) {
    throw new HttpError(
      404,
      `User ${input.memberName} for group ${input.groupID} not found.`,
    );
  }

  if (!isPassphraseValid(user.secretPassphrase, input.passphrase)) {
    throw new HttpError(401, 'Invalid passphrase provided');
  }

  await setLoggedInTimestampRepo({
    memberName: input.memberName,
    groupID: input.groupID,
  });
  const tokenResponse = {
    token: sign(
      {
        memberName: user.memberName,
        groupID: user.groupID,
        email: user.email,
        admin: user.admin,
      },
      process.env.JWT_SECRET as string,
      { expiresIn: TOKEN_EXPIRY },
    ),
    message: 'Successfully logged in!',
  };

  return tokenResponse;
}
