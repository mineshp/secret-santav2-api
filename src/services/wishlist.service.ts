import { GetSecretSantaRequestInput, GiftIdea } from '@mytypes/secretSanta';
import {
  updateExclusionForMemberRepo,
  addGiftIdeasForMemberRepo,
  getGiftIdeasForMemberRepo,
} from '@repositories/wishlist.repository';

export async function getGiftIdeasForMember(
  input: GetSecretSantaRequestInput,
): Promise<GiftIdea[]> {
  const giftIdeas = await getGiftIdeasForMemberRepo(
    input.groupID,
    input.memberName,
  );

  return giftIdeas || [];
}

export async function addGiftIdeasForMember(input: {
  memberName: string;
  groupID: string;
  giftIdeas: GiftIdea[];
}): Promise<void> {
  const { memberName, groupID, giftIdeas } = input;

  return addGiftIdeasForMemberRepo({ memberName, groupID, giftIdeas });
}

export async function updateExclusionForMember(input: {
  memberName: string;
  groupID: string;
  exclusions: string[];
}): Promise<void> {
  const { memberName, groupID, exclusions } = input;

  return updateExclusionForMemberRepo({ memberName, groupID, exclusions });
}
