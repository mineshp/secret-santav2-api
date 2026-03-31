jest.mock('@email/drawGenerated', () => ({
  sendEmails: jest.fn(),
  buildAdminVerificationEmail: jest.fn((payload, mailConfig) => ({
    emailType: 'ADMIN_VERIFICATION',
    mailConfig,
    payload,
  })),
}));

jest.mock('@repositories/auth.repository', () => ({
  validateUserRepo: jest.fn(),
  setLoggedInTimestampRepo: jest.fn(),
  setupAdminUserRepo: jest.fn(),
  findUserByVerificationTokenRepo: jest.fn(),
  markUserAsVerifiedRepo: jest.fn(),
}));

jest.mock('@repositories/admin.repository', () => ({
  getMembersFromGroupIDRepo: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

jest.mock('../../../src/utilities/codes', () => ({
  __esModule: true,
  default: ['holly'],
}));

process.env.JWT_SECRET = 'testSecret';

import jwt from 'jsonwebtoken';
import {
  validateUserRepo,
  setLoggedInTimestampRepo,
  setupAdminUserRepo,
  findUserByVerificationTokenRepo,
  markUserAsVerifiedRepo,
} from '@repositories/auth.repository';
import { getMembersFromGroupIDRepo } from '@repositories/admin.repository';
import {
  validateSignupAndCreateAdmin,
  validateUserService,
  verifyAdminEmail,
} from '@services/auth.service';
import {
  GroupMemberWithAuthAndToken,
  SecretSantaMemberWithAuth,
} from '@mytypes/admin';
import codes from '../../../src/utilities/codes';
import { sendEmails, buildAdminVerificationEmail } from '@email/drawGenerated';
import { createHash } from 'crypto';

describe('Auth Service', () => {
  describe('service > validateUserService', () => {
    const authUser = {
      memberName: 'testUser',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      email: 'testUser@test.com',
      admin: false,
    };

    beforeEach(async () => {
      (validateUserRepo as jest.Mock).mockResolvedValue(authUser);
      (setLoggedInTimestampRepo as jest.Mock).mockResolvedValue({});
      (jwt.sign as jest.Mock).mockReturnValue('mock-jwt-token');
      (sendEmails as jest.Mock).mockResolvedValue({
        Payload: 'Sent Email successfully',
      });
      (buildAdminVerificationEmail as jest.Mock).mockImplementation(
        (payload, mailConfig) => ({
          emailType: 'ADMIN_VERIFICATION',
          mailConfig,
          payload,
        }),
      );
    });

    afterEach(() => {
      jest.resetAllMocks();

      (buildAdminVerificationEmail as jest.Mock).mockImplementation(
        (payload, mailConfig) => ({
          emailType: 'ADMIN_VERIFICATION',
          mailConfig,
          payload,
        }),
      );
    });

    test('should successfully validate user', async () => {
      const tokenResponse = await validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      });

      expect(setLoggedInTimestampRepo).toHaveBeenCalledWith({
        memberName: 'testUser',
        groupID: 'testGroup',
      });

      expect(jwt.sign).toHaveBeenCalledWith(
        {
          memberName: 'testUser',
          groupID: 'testGroup',
          email: 'testUser@test.com',
          admin: false,
        },
        'testSecret',
        { expiresIn: '40d' },
      );

      expect(tokenResponse).toEqual({
        token: 'mock-jwt-token',
        message: 'Successfully logged in!',
      });
    });
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue(undefined);

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 404,
      message: `User testUser for group testGroup not found.`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue(undefined);

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 404,
      message: `User testUser for group testGroup not found.`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });

  test('should throw a 404 error if user is not found to validate', async () => {
    (validateUserRepo as jest.Mock).mockResolvedValue({
      memberName: 'testUser',
      groupID: 'testGroup',
      secretPassphrase: 'robin',
      email: 'testUser@test.com',
      admin: false,
    });

    await expect(
      validateUserService({
        groupID: 'testGroup',
        memberName: 'testUser',
        passphrase: 'holly',
      }),
    ).rejects.toMatchObject({
      status: 401,
      message: `Invalid passphrase provided`,
    });

    expect(setLoggedInTimestampRepo).not.toHaveBeenCalled();

    expect(jwt.sign).not.toHaveBeenCalled();
  });
});

describe('service > validateSignupAndCreateAdmin', () => {
  const membersInGroupWithAuth: SecretSantaMemberWithAuth[] = [
    {
      memberName: 'testUser1',
      email: 'testUser1@test.com',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      createdAt: new Date().toISOString(),
      lastLoggedIn: new Date().toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: true,
      accountStatus: 'VERIFIED',
    },
    {
      memberName: 'testUser2',
      email: 'testUser2@test.com',
      groupID: 'testGroup',
      secretPassphrase: 'holly',
      createdAt: new Date().toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
      accountStatus: 'VERIFIED',
    },
  ];

  beforeEach(async () => {
    (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValue(
      membersInGroupWithAuth,
    );
  });

  afterEach(() => {
    jest.resetAllMocks();
  });
  it('successfully signup admin member', async () => {
    (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValue([]);

    const response = await validateSignupAndCreateAdmin({
      memberName: 'newAdmin',
      groupID: 'testGroup',
      email: 'test@test.com',
    });

    expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    expect(setupAdminUserRepo).toHaveBeenCalledWith({
      memberName: 'newAdmin',
      groupID: 'testGroup',
      email: 'test@test.com',
      secretPassphrase: 'holly',
      verificationToken: expect.any(String),
      verificationExpires: expect.any(String),
    });
    expect(sendEmails).toHaveBeenCalledWith([
      {
        emailType: 'ADMIN_VERIFICATION',
        mailConfig: {
          from: process.env.SENDER_EMAIL,
          reply_to: process.env.REPLY_TO_EMAIL,
          subject: '🔑 Verify and confirm your account for secret santa',
        },
        payload: {
          adminName: 'newAdmin',
          groupName: 'testGroup',
          email: 'test@test.com',
          verificationLink: expect.stringContaining(
            'https://secretsanta.mineshdesigns.co.uk/verify?token=',
          ),
        },
      },
    ]);
  });

  it('should throw a 400 http error when group name already exists', async () => {
    (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValue(
      membersInGroupWithAuth,
    );

    await expect(
      validateSignupAndCreateAdmin({
        memberName: 'newAdmin',
        groupID: 'testGroup',
        email: 'test@test.com',
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Group testGroup already exists.',
    });

    expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    expect(setupAdminUserRepo).not.toHaveBeenCalled();
  });
});

describe('service > verifyAdminEmail', () => {
  let rawToken: string;
  let hashedToken: string;
  let membersWithVerificationToken: GroupMemberWithAuthAndToken[];
  beforeEach(() => {
    rawToken = 'test-token';
    hashedToken = createHash('sha256').update(rawToken).digest('hex');
    membersWithVerificationToken = [
      {
        memberName: 'newAdmin',
        email: 'test@test.com',
        groupID: 'testGroup',
        verificationExpires: new Date(
          Date.now() + 24 * 60 * 60 * 1000,
        ).toISOString(),
        verificationToken: hashedToken,
      },
    ];
  });
  afterEach(() => {
    jest.resetAllMocks();
  });
  it('successfully verify admin member', async () => {
    (findUserByVerificationTokenRepo as jest.Mock).mockResolvedValue(
      membersWithVerificationToken,
    );

    const response = await verifyAdminEmail({
      token: rawToken,
    });

    expect(findUserByVerificationTokenRepo).toHaveBeenCalledWith({
      verificationToken: hashedToken,
    });
    expect(markUserAsVerifiedRepo).toHaveBeenCalledWith({
      memberName: 'newAdmin',
      groupID: 'testGroup',
      email: 'test@test.com',
    });
    expect(response).toEqual({
      message: 'Account successfully verified! You can now log in.',
    });
  });

  it('should throw a 400 http error when user is empty array', async () => {
    (findUserByVerificationTokenRepo as jest.Mock).mockResolvedValueOnce([]);

    await expect(
      verifyAdminEmail({
        token: rawToken,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Invalid or expired verification token.',
    });

    expect(findUserByVerificationTokenRepo).toHaveBeenCalledWith({
      verificationToken: hashedToken,
    });
    expect(markUserAsVerifiedRepo).not.toHaveBeenCalled();
  });

  it('should throw a 400 http error when user is undefined', async () => {
    (findUserByVerificationTokenRepo as jest.Mock).mockResolvedValueOnce(
      undefined,
    );

    await expect(
      verifyAdminEmail({
        token: rawToken,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Invalid or expired verification token.',
    });

    expect(findUserByVerificationTokenRepo).toHaveBeenCalledWith({
      verificationToken: hashedToken,
    });
    expect(markUserAsVerifiedRepo).not.toHaveBeenCalled();
  });

  it('should throw a 400 http error when verification token does not match', async () => {
    const rawToken = 'fake-token';
    const hashedToken = createHash('sha256').update(rawToken).digest('hex');
    (findUserByVerificationTokenRepo as jest.Mock).mockResolvedValue(
      membersWithVerificationToken,
    );

    await expect(
      verifyAdminEmail({
        token: rawToken,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Invalid or expired verification token.',
    });

    expect(findUserByVerificationTokenRepo).toHaveBeenCalledWith({
      verificationToken: hashedToken,
    });
    expect(markUserAsVerifiedRepo).not.toHaveBeenCalled();
  });

  it('should throw a 400 http error when verification token has expired', async () => {
    const membersWithExpiredVerificationToken = [
      {
        memberName: 'newAdmin',
        email: 'test@test.com',
        groupID: 'testGroup',
        verificationExpires: new Date(
          Date.now() - 24 * 60 * 60 * 1000, // Set to past date
        ).toISOString(),
        verificationToken: hashedToken,
      },
    ];
    (findUserByVerificationTokenRepo as jest.Mock).mockResolvedValue(
      membersWithExpiredVerificationToken,
    );

    await expect(
      verifyAdminEmail({
        token: rawToken,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Verification token has expired.',
    });

    expect(findUserByVerificationTokenRepo).toHaveBeenCalledWith({
      verificationToken: hashedToken,
    });
    expect(markUserAsVerifiedRepo).not.toHaveBeenCalled();
  });
});
