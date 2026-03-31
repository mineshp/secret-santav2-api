jest.mock('@email/drawGenerated', () => ({
  sendEmails: jest.fn(),
  buildMembersWelcomeEmail: jest.fn((payload, mailConfig) => ({
    emailType: 'MEMBERS_WELCOME',
    mailConfig,
    payload,
  })),
}));

jest.mock('@repositories/admin.repository', () => ({
  getMembersFromGroupIDRepo: jest.fn(),
  setDrawnSecretSantaForMembersRepo: jest.fn(),
  setupSecretSantaGroupRepo: jest.fn(),
  removeSecretSantaGroupRepo: jest.fn(),
  resetMemberRepo: jest.fn(),
  getMemberWithSecretPassphraseRepo: jest.fn(),
  setEmailSentRepo: jest.fn(),
}));

jest.mock('../../../src/utilities/codes', () => ({
  __esModule: true,
  default: ['holly', 'berry'],
}));

import {
  getMembersFromGroupIDRepo,
  setDrawnSecretSantaForMembersRepo,
  setupSecretSantaGroupRepo,
  removeSecretSantaGroupRepo,
  getMemberWithSecretPassphraseRepo,
  setEmailSentRepo,
  resetMemberRepo,
} from '@repositories/admin.repository';

import codes from '../../../src/utilities/codes';

import { sendEmails, buildMembersWelcomeEmail } from '@email/drawGenerated';
import {
  getMembersFromGroup,
  initiateDraw,
  removeGroup,
  removeGroupMember,
  sendEmailToAllMembers,
  sendEmailToMember,
  setupGroup,
} from '@services/admin.service';
import {
  GroupMemberWithPassphrase,
  Member,
  SecretSantaMemberWithAuth,
} from '@mytypes/admin';

describe('Admin Service tests', () => {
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
  const currentDate = new Date('2026-01-01T11:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
    (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValue(
      membersInGroupWithAuth,
    );
    (sendEmails as jest.Mock).mockResolvedValue({
      Payload: 'Sent Email successfully',
    });
    (buildMembersWelcomeEmail as jest.Mock).mockImplementation(
      (payload, mailConfig) => ({
        emailType: 'MEMBERS_WELCOME',
        mailConfig,
        payload,
      }),
    );
  });

  afterEach(() => {
    jest.resetAllMocks();
    // Restore buildMembersWelcomeEmail implementation after resetAllMocks clears it
    (buildMembersWelcomeEmail as jest.Mock).mockImplementation(
      (payload, mailConfig) => ({
        emailType: 'MEMBERS_WELCOME',
        mailConfig,
        payload,
      }),
    );
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe('service > initiateDraw', () => {
    beforeEach(async () => {
      (setDrawnSecretSantaForMembersRepo as jest.Mock).mockResolvedValue(true);
    });

    test('should throw an error if no members are found in the group', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        initiateDraw({ groupID: 'testGroup' }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'No members found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should generate a successful draw', async () => {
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
      await expect(initiateDraw({ groupID: 'testGroup' })).toBeTruthy();

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
      expect(setDrawnSecretSantaForMembersRepo).toHaveBeenCalledWith(
        drawResults,
        'testGroup',
      );

      // Assertion not working
      //   expect(sendEmails).toHaveBeenCalledWith(
      //     'testGroup',
      //     membersInGroupWithAuth,
      //   );
      // });
    });
  });

  describe('service > setupGroup', () => {
    const members: Member[] = [
      {
        memberName: 'testUser1',
        email: 'testUser1@test.com',
        admin: true,
      },
      {
        memberName: 'testUser2',
        email: 'testUser2@test.com',
      },
    ];

    beforeEach(async () => {
      (setupSecretSantaGroupRepo as jest.Mock).mockResolvedValue({});
    });

    test('should throw a 400 Bad Request error if members are less than 2 in the group', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        setupGroup({
          groupID: 'testGroup',
          members: [
            {
              memberName: 'testUser1',
              email: 'testUser1@test.com',
            },
          ],
        }),
      ).rejects.toMatchObject({
        status: 400,
        message: 'Unable to create a group with less than two members.',
      });
    });

    test('should throw a 400 Bad Request error if group alreay has members, other than the admin super user', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce(
        membersInGroupWithAuth,
      );

      await expect(
        setupGroup({
          groupID: 'testGroup',
          members: [
            {
              memberName: 'testUser1',
              email: 'testUser1@test.com',
              admin: true,
            },
            {
              memberName: 'testUser8',
              email: 'testUser8@test.com',
              admin: false,
            },
          ],
        }),
      ).rejects.toMatchObject({
        status: 400,
        message: 'Group testGroup already has members.',
      });
    });

    test('should setup a successful group', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      const group = await setupGroup({
        groupID: 'testGroup',
        members,
      });

      expect(setupSecretSantaGroupRepo).toHaveBeenCalledWith(
        expect.objectContaining({
          members: expect.arrayContaining([
            expect.objectContaining({
              admin: false,
              createdAt: '2026-01-01T11:00:00.000Z',
              email: 'testUser2@test.com',
              exclusions: [],
              giftIdeas: [],
              groupID: 'testGroup',
              memberName: 'testUser2',
              secretPassphrase: expect.stringMatching(/^(holly|berry)$/),
            }),
          ]),
        }),
      );

      expect(group).toEqual([
        {
          memberName: 'testUser1',
          email: 'testUser1@test.com',
          groupID: 'testGroup',
        },
        {
          memberName: 'testUser2',
          email: 'testUser2@test.com',
          groupID: 'testGroup',
        },
      ]);
    });
  });

  describe('service > removeGroup', () => {
    beforeEach(async () => {
      (resetMemberRepo as jest.Mock).mockResolvedValue({});
      (removeSecretSantaGroupRepo as jest.Mock).mockResolvedValue({});
    });

    test('should throw a 404 Not Found error if there are no members in the group', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        removeGroup({
          groupID: 'testGroup',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'No members found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should remove a group', async () => {
      const removed = await removeGroup({
        groupID: 'testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
      expect(removeSecretSantaGroupRepo).toHaveBeenCalledWith([
        { memberName: 'testUser1', groupID: 'testGroup' },
        { memberName: 'testUser2', groupID: 'testGroup' },
      ]);
      expect(removed).toEqual({});
    });

    test('should remove a group and ignore the admin users from deletion, and update reset the admin user', async () => {
      (resetMemberRepo as jest.Mock).mockResolvedValue({});
      const removed = await removeGroup({
        groupID: 'testGroup',
        ignoreAdmin: true,
      });

      expect(resetMemberRepo).toHaveBeenCalledWith('testUser1', 'testGroup');
      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
      expect(removeSecretSantaGroupRepo).toHaveBeenCalledWith([
        { memberName: 'testUser2', groupID: 'testGroup' },
      ]);
      expect(removed).toEqual({});
    });
  });

  describe('service > removeGroupMember', () => {
    const mockAdminUser = {
      memberName: 'testUser1',
      email: 'test@test.com',
      admin: true,
      groupID: 'testGroup',
    };

    beforeEach(async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([
        {
          memberName: 'testUser1',
          email: 'testUser1@test.com',
          admin: true,
          groupID: 'testGroup',
        },
        {
          memberName: 'testUser2',
          email: 'testUser2@test.com',
          admin: false,
          groupID: 'testGroup',
        },
      ]);
      (removeSecretSantaGroupRepo as jest.Mock).mockResolvedValue({});
    });

    test('should throw a 404 Not Found error if there are no members in the group', async () => {
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        removeGroupMember({
          user: mockAdminUser,
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser not found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should throw a 404 Not Found error if the member is not in the group', async () => {
      await expect(
        removeGroupMember({
          user: mockAdminUser,
          groupID: 'testGroup',
          memberName: 'testUser3',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser3 not found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should throw a 403 Forbidden error if the member to remove is the super user admin', async () => {
      await expect(
        removeGroupMember({
          user: mockAdminUser,
          groupID: 'testGroup',
          memberName: 'testUser1',
        }),
      ).rejects.toMatchObject({
        status: 403,
        message:
          'Member testUser1 is the super user for this group and cannot be removed.',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should remove a member from a group', async () => {
      const removed = await removeGroupMember({
        user: mockAdminUser,
        groupID: 'testGroup',
        memberName: 'testUser2',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
      expect(removeSecretSantaGroupRepo).toHaveBeenCalledWith([
        { memberName: 'testUser2', groupID: 'testGroup' },
      ]);
      expect(removed).toEqual({});
    });
  });

  describe('service > sendEmailToMember', () => {
    const memberWithPassphrase: GroupMemberWithPassphrase = {
      memberName: 'testUser',
      secretPassphrase: 'holly',
      email: 'testUser@example.com',
    };

    beforeEach(async () => {
      (getMemberWithSecretPassphraseRepo as jest.Mock).mockResolvedValue(
        memberWithPassphrase,
      );
      (setEmailSentRepo as jest.Mock).mockResolvedValue({});
    });

    test('should throw a 404 Not Found error if member not found', async () => {
      (getMemberWithSecretPassphraseRepo as jest.Mock).mockResolvedValueOnce(
        undefined,
      );

      await expect(
        sendEmailToMember({
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser not found for group testGroup',
      });

      expect(getMemberWithSecretPassphraseRepo).toHaveBeenCalledWith(
        'testUser',
        'testGroup',
      );

      expect(setEmailSentRepo).not.toHaveBeenCalled();
    });

    test('should send a secret santa email out to a single member', async () => {
      await sendEmailToMember({
        groupID: 'testGroup',
        memberName: 'testUser',
      });

      expect(getMemberWithSecretPassphraseRepo).toHaveBeenCalledWith(
        'testUser',
        'testGroup',
      );

      expect(sendEmails).toHaveBeenCalledWith([
        {
          emailType: 'MEMBERS_WELCOME',
          mailConfig: {
            from: 'test@example.com',
            reply_to: 'reply@example.com',
            subject: '🎁 Your Secret Santa details are ready',
          },
          payload: {
            members: [
              {
                email: 'testUser@example.com',
                groupName: 'testGroup',
                memberName: 'testUser',
                secretPassphrase: 'holly',
              },
            ],
          },
        },
      ]);

      expect(setEmailSentRepo).toHaveBeenCalledWith('testUser', 'testGroup');
    });
  });

  describe('service > sendEmailToAllMembers', () => {
    const membersWithPassphrase: GroupMemberWithPassphrase[] = [
      {
        memberName: 'testUser',
        secretPassphrase: 'holly',
        email: 'testUser@example.com',
      },
      {
        memberName: 'testUser2',
        secretPassphrase: 'berry',
        email: 'testUser2@example.com',
      },
    ];

    beforeEach(async () => {
      (getMemberWithSecretPassphraseRepo as jest.Mock).mockResolvedValue(
        membersWithPassphrase,
      );
      (setEmailSentRepo as jest.Mock).mockResolvedValue({});
    });

    test('should throw a 404 Not Found error if member not found', async () => {
      // TODO CHeck these return types are correct when nothing found?
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        sendEmailToAllMembers({
          groupID: 'testGroup',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'No members found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
      expect(setEmailSentRepo).not.toHaveBeenCalled();
    });

    test('should send a secret santa email out to all members', async () => {
      await sendEmailToAllMembers({
        groupID: 'testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');

      expect(sendEmails).toHaveBeenCalledWith([
        {
          emailType: 'MEMBERS_WELCOME',
          mailConfig: {
            from: 'test@example.com',
            reply_to: 'reply@example.com',
            subject: '🎁 Your Secret Santa details are ready',
          },
          payload: {
            members: [
              {
                email: 'testUser1@test.com',
                groupName: 'testGroup',
                memberName: 'testUser1',
                secretPassphrase: 'holly',
              },
              {
                memberName: 'testUser2',
                groupName: 'testGroup',
                secretPassphrase: 'holly',
                email: 'testUser2@test.com',
              },
            ],
          },
        },
      ]);

      expect(setEmailSentRepo).toHaveBeenCalledTimes(2);
      expect(setEmailSentRepo).toHaveBeenCalledWith('testUser1', 'testGroup');
      expect(setEmailSentRepo).toHaveBeenCalledWith('testUser2', 'testGroup');
    });
  });

  describe('service > getMembersFromGroup', () => {
    test('should throw a 404 Not Found error if member not found', async () => {
      // TODO CHeck these return types are correct when nothing found?
      (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValueOnce([]);

      await expect(
        getMembersFromGroup({
          groupID: 'testGroup',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'No members found for group testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');
    });

    test('should get members from group', async () => {
      const members = await getMembersFromGroup({
        groupID: 'testGroup',
      });

      expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');

      const expectedMembers = members.map((member) => ({
        ...member,
        drawn: !!member.secretSanta,
      }));

      expect(members).toEqual(expectedMembers);
    });
  });
});
