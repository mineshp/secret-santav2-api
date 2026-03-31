import * as drawGenerated from '@email/drawGenerated';
import crypto from 'crypto';
import { sign } from 'jsonwebtoken';

import {
  findUserByVerificationTokenRepo,
  markUserAsVerifiedRepo,
  setLoggedInTimestampRepo,
  setupAdminUserRepo,
  validateUserRepo,
} from '@repositories/auth.repository';

import { HttpError } from '../errors/HttpError';
import {
  getMembersFromGroupIDRepo,
  setEmailSentRepo,
} from '@repositories/admin.repository';
import codes from '../utilities/codes';
import { buildAdminVerificationEmail, sendEmails } from '@email/drawGenerated';

const TOKEN_EXPIRY = '40d';

interface ValidateUserServiceInput {
  memberName: string;
  groupID: string;
  passphrase: string;
}

interface ValidateSignupInput {
  memberName: string;
  groupID: string;
  email: string;
}

interface AdminVerificationInput {
  adminName: string;
  groupName: string;
  email: string;
  verificationLink: string;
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

export async function validateSignupAndCreateAdmin(input: ValidateSignupInput) {
  const members = await getMembersFromGroupIDRepo(input.groupID);

  if (members.length > 0) {
    throw new HttpError(400, `Group ${input.groupID} already exists.`);
  }

  const allCodes = [...codes];
  const randNum = Math.floor(Math.random() * allCodes.length);
  const code = allCodes[randNum];

  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  await setupAdminUserRepo({
    memberName: input.memberName,
    groupID: input.groupID,
    email: input.email,
    secretPassphrase: code,
    verificationToken: hashedToken,
    verificationExpires: new Date(
      Date.now() + 24 * 60 * 60 * 1000,
    ).toISOString(), // 24 hours from now
  });

  return sendVerificationEmailToAdmin({
    adminName: input.memberName,
    groupName: input.groupID,
    email: input.email,
    verificationLink: `https://secretsanta.mineshdesigns.co.uk/verify?token=${rawToken}`,
  });
}

export async function sendVerificationEmailToAdmin(
  input: AdminVerificationInput,
) {
  const emailBody = buildAdminVerificationEmail(
    {
      adminName: input.adminName,
      groupName: input.groupName,
      email: input.email,
      verificationLink: input.verificationLink,
    },
    {
      from: process.env.SENDER_EMAIL!,
      reply_to: process.env.REPLY_TO_EMAIL!,
      subject: `🔑 Verify and confirm your account for secret santa`,
    },
  );

  // TODO: Set a verification email sent flag
  return sendEmails([emailBody]);
}

export async function verifyAdminEmail(input: { token: string }) {
  const hashedToken = crypto
    .createHash('sha256')
    .update(input.token)
    .digest('hex');

  const users = await findUserByVerificationTokenRepo({
    verificationToken: hashedToken,
  });

  if (!users || users.length === 0) {
    throw new HttpError(400, 'Invalid or expired verification token.');
  }

  const user = users[0];
  console.log(user.verificationToken);
  console.log(hashedToken);
  if (user.verificationToken !== hashedToken) {
    throw new HttpError(400, 'Invalid or expired verification token.');
  }

  if (new Date(user.verificationExpires) < new Date()) {
    throw new HttpError(400, 'Verification token has expired.');
  }

  // If we reach here, the token is valid. We can mark the user as verified.
  await markUserAsVerifiedRepo({
    memberName: user.memberName,
    groupID: user.groupID,
    email: user.email!,
  });

  return {
    message: 'Account successfully verified! You can now log in.',
  };
}
