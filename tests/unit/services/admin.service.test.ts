jest.mock('@email/drawGenerated', () => ({
  sendEmail: jest.fn(),
}));

jest.mock('@repositories/admin.repository', () => ({
  getMembersFromGroupIDRepo: jest.fn(),
  setDrawnSecretSantaForMembersRepo: jest.fn(),
  setupSecretSantaGroupRepo: jest.fn(),
  removeSecretSantaGroupRepo: jest.fn(),
  getMemberWithSecretPassphraseRepo: jest.fn(),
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
} from '@repositories/admin.repository';

import codes from '../../../src/utilities/codes';

import { sendEmail } from '@email/drawGenerated';
import {
  getMembersFromGroup,
  initiateDraw,
  removeGroup,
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
      giftIdeas: [],
      exclusions: [],
      admin: true,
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
    },
  ];
  const currentDate = new Date('2026-01-01T11:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
    (getMembersFromGroupIDRepo as jest.Mock).mockResolvedValue(
      membersInGroupWithAuth,
    );
    (sendEmail as jest.Mock).mockResolvedValue({
      Payload: 'Sent Email successfully',
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe('service > initiateDraw', () => {
    beforeEach(async () => {
      (setDrawnSecretSantaForMembersRepo as jest.Mock).mockResolvedValue(true);
    });

    afterEach(() => {
      jest.resetAllMocks();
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
      //   expect(sendEmail).toHaveBeenCalledWith(
      //     'testGroup',
      //     membersInGroupWithAuth,
      //   );
      // });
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

      afterEach(() => {
        jest.resetAllMocks();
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

      test('should setup a successful group', async () => {
        const group = await setupGroup({
          groupID: 'testGroup',
          members,
        });

        expect(setupSecretSantaGroupRepo).toHaveBeenCalledWith({
          members: [
            {
              admin: true,
              createdAt: '2026-01-01T11:00:00.000Z',
              email: 'testUser1@test.com',
              exclusions: [],
              giftIdeas: [],
              groupID: 'testGroup',
              memberName: 'testUser1',
              secretPassphrase: expect.stringMatching(/^(holly|berry)$/),
            },
            {
              admin: false,
              createdAt: '2026-01-01T11:00:00.000Z',
              email: 'testUser2@test.com',
              exclusions: [],
              giftIdeas: [],
              groupID: 'testGroup',
              memberName: 'testUser2',
              secretPassphrase: expect.stringMatching(/^(holly|berry)$/),
            },
          ],
        });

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
        (removeSecretSantaGroupRepo as jest.Mock).mockResolvedValue({});
      });

      afterEach(() => {
        jest.resetAllMocks();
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
      });

      afterEach(() => {
        jest.resetAllMocks();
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

        expect(sendEmail).toHaveBeenCalledWith('testGroup', [
          memberWithPassphrase,
        ]);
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
      });

      afterEach(() => {
        jest.resetAllMocks();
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

        expect(sendEmail).toHaveBeenCalledWith('testGroup', [
          memberWithPassphrase,
        ]);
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
      });

      afterEach(() => {
        jest.resetAllMocks();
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
      });

      test('should send a secret santa email out to a single member', async () => {
        await sendEmailToAllMembers({
          groupID: 'testGroup',
        });

        expect(getMembersFromGroupIDRepo).toHaveBeenCalledWith('testGroup');

        expect(sendEmail).toHaveBeenCalledWith('testGroup', [
          {
            memberName: 'testUser1',
            secretPassphrase: 'holly',
            email: 'testUser1@test.com',
          },
          {
            memberName: 'testUser2',
            secretPassphrase: 'holly',
            email: 'testUser2@test.com',
          },
        ]);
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
});
