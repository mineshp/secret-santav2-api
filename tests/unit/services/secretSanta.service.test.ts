jest.mock('@repositories/secretSanta.repository', () => ({
  getSecretSantaByKey: jest.fn(),
  setSecretSantaRevealedFlagRepo: jest.fn(),
  getSecretSantaRevealedFlagRepo: jest.fn(),
}));

jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
}));

process.env.JWT_SECRET = 'testSecret';

import {
  getSecretSantaByKey,
  getSecretSantaRevealedFlagRepo,
  setSecretSantaRevealedFlagRepo,
} from '@repositories/secretSanta.repository';
import {
  getMySecretSanta,
  getSecretSantaRevealedFlag,
  setSecretSantaRevealedFlag,
} from '@services/secretSanta.service';

describe('Secret Santa Service', () => {
  const currentDate = new Date('2026-01-01T11:00:00.000Z');

  beforeEach(() => {
    jest.useFakeTimers().setSystemTime(currentDate);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  describe('service > getMySecretSanta', () => {
    const member = {
      memberName: 'testUser',
      email: 'testUser@test.com',
      groupID: 'testGroup',
      secretSanta: 'testUser2',
      createdAt: currentDate.toISOString(),
      giftIdeas: [],
      exclusions: [],
      admin: false,
      lastLoggedIn: currentDate.toISOString(),
      giftIdeasLastUpdated: currentDate.toISOString(),
    };

    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(currentDate);
      (getSecretSantaByKey as jest.Mock).mockResolvedValue(member);
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('should throw an error if no members are found in the group', async () => {
      (getSecretSantaByKey as jest.Mock).mockResolvedValueOnce(undefined);

      await expect(
        getMySecretSanta({ groupID: 'testGroup', memberName: 'testUser' }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser not found for group testGroup',
      });

      expect(getSecretSantaByKey).toHaveBeenCalledWith('testGroup', 'testUser');
    });

    test('should get secret santa', async () => {
      const memberWithAssignedSanta = await getMySecretSanta({
        groupID: 'testGroup',
        memberName: 'testUser',
      });
      expect(memberWithAssignedSanta).toEqual({
        memberName: 'testUser',
        email: 'testUser@test.com',
        groupID: 'testGroup',
        secretSanta: 'testUser2',
        createdAt: '2026-01-01T11:00:00.000Z',
        giftIdeas: [],
        exclusions: [],
        admin: false,
        lastLoggedIn: '2026-01-01T11:00:00.000Z',
        giftIdeasLastUpdated: '2026-01-01T11:00:00.000Z',
      });
      expect(getSecretSantaByKey).toHaveBeenCalledWith('testGroup', 'testUser');
    });
  });

  describe('service > setSecretSantaRevealedFlag', () => {
    beforeEach(() => {
      (setSecretSantaRevealedFlagRepo as jest.Mock).mockResolvedValue({});
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('should throw an error if no members are found in the group', async () => {
      (setSecretSantaRevealedFlagRepo as jest.Mock).mockRejectedValueOnce(
        new Error('Failed to find member in group'),
      );

      await expect(
        setSecretSantaRevealedFlag({
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser not found for group testGroup',
      });

      expect(setSecretSantaRevealedFlagRepo).toHaveBeenCalledWith(
        'testGroup',
        'testUser',
      );
    });

    test('should set secret santa revealed flag', async () => {
      await expect(
        setSecretSantaRevealedFlag({
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).resolves;

      expect(setSecretSantaRevealedFlagRepo).toHaveBeenCalledWith(
        'testGroup',
        'testUser',
      );
    });
  });

  describe('service > getSecretSantaRevealedFlag', () => {
    beforeEach(() => {
      (getSecretSantaRevealedFlagRepo as jest.Mock).mockResolvedValue({
        revealedStatus: true,
      });
    });

    afterEach(() => {
      jest.resetAllMocks();
    });

    test('should throw an error if no members are found in the group', async () => {
      (getSecretSantaRevealedFlagRepo as jest.Mock).mockResolvedValueOnce(
        undefined,
      );

      await expect(
        getSecretSantaRevealedFlag({
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).rejects.toMatchObject({
        status: 404,
        message: 'Member testUser not found for group testGroup',
      });

      expect(getSecretSantaRevealedFlagRepo).toHaveBeenCalledWith(
        'testGroup',
        'testUser',
      );
    });

    test('should set secret santa revealed flag', async () => {
      expect(
        await getSecretSantaRevealedFlag({
          groupID: 'testGroup',
          memberName: 'testUser',
        }),
      ).toEqual(true);

      expect(getSecretSantaRevealedFlagRepo).toHaveBeenCalledWith(
        'testGroup',
        'testUser',
      );
    });
  });
});
