import {
  getGiftIdeasForMemberRepo,
  addGiftIdeasForMemberRepo,
  updateExclusionForMemberRepo,
} from '@repositories/wishlist.repository';
import {
  getGiftIdeasForMember,
  addGiftIdeasForMember,
  updateExclusionForMember,
} from '@services/wishlist.service';

jest.mock('@repositories/wishlist.repository', () => ({
  getGiftIdeasForMemberRepo: jest.fn(),
  updateGiftIdeasLastUpdatedRepo: jest.fn(),
  addGiftIdeasForMemberRepo: jest.fn(),
  updateExclusionForMemberRepo: jest.fn(),
}));

describe('service > getGiftIdeasForMember', () => {
  afterEach(() => jest.resetAllMocks());

  test('should get gift ideas, if gift ideas for member exists', async () => {
    (getGiftIdeasForMemberRepo as jest.Mock).mockResolvedValueOnce([
      'laptop',
      'mobile',
      'pen',
    ]);
    expect(
      await getGiftIdeasForMember({
        memberName: 'testUser',
        groupID: 'testGroup',
      }),
    ).toEqual(['laptop', 'mobile', 'pen']);
  });

  test('should return an empty gift ideas list, if no gift ideas for member exists', async () => {
    (getGiftIdeasForMemberRepo as jest.Mock).mockResolvedValueOnce(undefined);
    expect(
      await getGiftIdeasForMember({
        memberName: 'testUser',
        groupID: 'testGroup',
      }),
    ).toEqual([]);
  });
});

describe('services > addGiftIdeasForMember', () => {
  afterEach(() => jest.resetAllMocks());

  test('should add gift ideas for a member', async () => {
    (addGiftIdeasForMemberRepo as jest.Mock).mockResolvedValueOnce({});

    await addGiftIdeasForMember({
      memberName: 'testUser',
      groupID: 'testGroup',
      giftIdeas: [
        { idea: 'Headphones' },
        { idea: 'Scarf' },
        { idea: 'Trainers' },
      ],
    });

    expect(addGiftIdeasForMemberRepo).toHaveBeenCalledWith({
      memberName: 'testUser',
      groupID: 'testGroup',
      giftIdeas: [
        { idea: 'Headphones' },
        { idea: 'Scarf' },
        { idea: 'Trainers' },
      ],
    });
  });
});

describe('services > updateExclusionForMember', () => {
  afterEach(() => jest.resetAllMocks());
  test('should updat exclusions for a member, so they can be excused from drawing someone from their exclusions list', async () => {
    (updateExclusionForMemberRepo as jest.Mock).mockResolvedValueOnce({});

    await updateExclusionForMember({
      memberName: 'testUser',
      groupID: 'testGroup',
      exclusions: ['Riaan'],
    });

    expect(updateExclusionForMemberRepo).toHaveBeenCalledWith({
      memberName: 'testUser',
      groupID: 'testGroup',
      exclusions: ['Riaan'],
    });
  });
});
