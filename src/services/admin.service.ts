import * as drawGenerated from '@email/drawGenerated';
import {
  Member,
  NewGroupCreatedResponse,
  SecretSantaGroup,
  SecretSantaMember,
  SecretSantaMemberWithAuth,
} from '@mytypes/admin';
import {
  getMembersFromGroupIDRepo,
  setupSecretSantaGroupRepo,
  setDrawnSecretSantaForMembersRepo,
  removeSecretSantaGroupRepo,
  getMemberWithSecretPassphraseRepo,
} from '@repositories/admin.repository';

import { HttpError } from '../errors/HttpError';
import codes from '../utilities/codes';
import { DrawResult, generateDraw, getListOfNames } from '../utilities/draw';

export async function initiateDraw(input: {
  groupID: string;
}): Promise<boolean> {
  const { groupID } = input;
  const membersForGroup = await getMembersFromGroupIDRepo(groupID);

  if (membersForGroup.length === 0) {
    throw new HttpError(404, `No members found for group ${groupID}`);
  }

  const secretSantaGroupMembersInfo: SecretSantaMember[] = membersForGroup.map(
    (member: SecretSantaMemberWithAuth) => ({
      memberName: member.memberName,
      secretPassphrase: undefined,
      email: member.email,
      groupID: member.groupID,
      createdAt: member.createdAt,
      giftIdeas: member.giftIdeas,
      exclusions: member.exclusions,
      admin: member.admin,
    }),
  );

  const namesInHat: string[] = getListOfNames(secretSantaGroupMembersInfo);

  const results: DrawResult[] = generateDraw(
    namesInHat,
    Object.assign([], namesInHat),
    secretSantaGroupMembersInfo,
  );

  const drawCompleted = await setDrawnSecretSantaForMembersRepo(
    results,
    groupID,
  );

  // TODO: Check this is needed
  // Now that the draw has been completed
  // We need to get the memberInfo again, as the secretSanta field should not be populated
  // This information is required for sending the emails out after the draw
  // const membersForGroupAfterDrawCompleted =
  //   await getMembersFromGroupIDRepo(groupID);

  // if (membersForGroupAfterDrawCompleted.length === 0) {
  //   throw new Error(
  //     `No members found for group ${groupID} after draw was completed`,
  //   );
  // }

  // const memberInfoWith: GroupMemberWithPassphrase[] =
  //   membersForGroupAfterDrawCompleted.map(
  //     ({ memberName, secretPassphrase, email }) => ({
  //       memberName,
  //       secretPassphrase,
  //       email,
  //     }),
  //   );

  if (drawCompleted) {
    await drawGenerated.sendEmail(groupID, membersForGroup);
    return true;
  }

  // Something happened which means the draw was not marked as complete
  return false;
}

export async function removeGroup(input: { groupID: string }): Promise<void> {
  const membersForGroup = await getMembersFromGroupIDRepo(input.groupID);
  console.log(membersForGroup);
  if (membersForGroup.length === 0) {
    throw new HttpError(404, `No members found for group ${input.groupID}`);
  }

  const membersToDelete: SecretSantaGroup[] = membersForGroup.map((member) => ({
    memberName: member.memberName,
    groupID: input.groupID,
  }));
  console.log(membersToDelete);
  return removeSecretSantaGroupRepo(membersToDelete);
}

export async function setupGroup(input: {
  groupID: string;
  members: Member[];
}): Promise<NewGroupCreatedResponse[]> {
  if (input.members.length <= 1) {
    throw new HttpError(
      400,
      'Unable to create a group with less than two members.',
    );
  }

  // Clone list to avoid mutating state
  const allCodes = [...codes];
  const buildMembers: SecretSantaMemberWithAuth[] = input.members.map(
    (person) => {
      const randNum = Math.floor(Math.random() * allCodes.length);
      const code = allCodes[randNum];
      // Remove code from list, so it doesn't get allocated to another member
      allCodes.splice(randNum, 1);
      return {
        ...person,
        groupID: input.groupID,
        secretPassphrase: code,
        createdAt: new Date().toISOString(),
        giftIdeas: [],
        exclusions: [],
        admin: person.admin ?? false,
      };
    },
  );

  await setupSecretSantaGroupRepo({ members: buildMembers });

  return buildMembers.map((member) => ({
    memberName: member.memberName,
    email: member.email,
    groupID: input.groupID,
  }));
}

export async function sendEmailToMember(input: {
  groupID: string;
  memberName: string;
}): Promise<unknown> {
  // TODO: Update this return type GroupMemberWithPassphrase
  const member = await getMemberWithSecretPassphraseRepo(
    input.memberName,
    input.groupID,
  );

  if (!member) {
    throw new HttpError(
      404,
      `Member ${input.memberName} not found for group ${input.groupID}`,
    );
  }

  return drawGenerated.sendEmail(input.groupID, [member]);
}

export async function sendEmailToAllMembers(input: {
  groupID: string;
}): Promise<unknown> {
  // TODO: Update this return type
  const membersForGroup = await getMembersFromGroupIDRepo(input.groupID);

  if (membersForGroup.length === 0) {
    throw new HttpError(404, `No members found for group ${input.groupID}`);
  }

  const members = membersForGroup.map(
    ({ memberName, secretPassphrase, email }) => ({
      memberName,
      secretPassphrase,
      email,
    }),
  );

  return drawGenerated.sendEmail(input.groupID, members);
}

export async function getMembersFromGroup(input: {
  groupID: string;
}): Promise<SecretSantaMember[]> {
  const membersForGroup = await getMembersFromGroupIDRepo(input.groupID);

  if (membersForGroup.length === 0) {
    throw new HttpError(404, `No members found for group ${input.groupID}`);
  }

  return membersForGroup.map((member) => ({
    ...member,
    drawn: !!member.secretSanta,
  }));
}
