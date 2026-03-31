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
  setEmailSentRepo,
  resetMemberRepo,
} from '@repositories/admin.repository';

import { HttpError } from '../errors/HttpError';
import codes from '../utilities/codes';
import { DrawResult, generateDraw, getListOfNames } from '../utilities/draw';
import { User } from '@mytypes/appState';
import { buildMembersWelcomeEmail, sendEmails } from '@email/drawGenerated';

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
    // console.log('Sending emails to members for group', groupID);
    // await drawGenerated.sendEmail(groupID, membersForGroup);
    return true;
  }

  // Something happened which means the draw was not marked as complete
  return false;
}

export async function removeGroup(input: {
  groupID: string;
  ignoreAdmin?: boolean;
}): Promise<void> {
  const membersForGroup = await getMembersFromGroupIDRepo(input.groupID);

  if (membersForGroup.length === 0) {
    throw new HttpError(404, `No members found for group ${input.groupID}`);
  }

  // Admin user would have logged in order to perform this action
  // This -> != checks for null and undefined
  const adminMember = membersForGroup.find(
    (member) => member.admin && member.lastLoggedIn != null,
  );

  if (input.ignoreAdmin && adminMember) {
    // Reset admin member data
    await resetMemberRepo(adminMember.memberName, input.groupID);
  }

  const membersToDelete: SecretSantaGroup[] = membersForGroup
    .filter((member) => {
      if (input.ignoreAdmin) {
        return member.admin === false;
      }
      return true;
    })
    .map((member) => ({
      memberName: member.memberName,
      groupID: input.groupID,
    }));

  return removeSecretSantaGroupRepo(membersToDelete);
}

export async function removeGroupMember(input: {
  user: User;
  groupID: string;
  memberName: string;
}): Promise<void> {
  const membersForGroup = await getMembersFromGroupIDRepo(input.groupID);
  const member = membersForGroup.find(
    (member) => member.memberName === input.memberName,
  );

  if (membersForGroup.length === 0 || !member) {
    throw new HttpError(
      404,
      `Member ${input.memberName} not found for group ${input.groupID}`,
    );
  }

  if (input.user.memberName === member.memberName && member.admin) {
    throw new HttpError(
      403,
      `Member ${input.user.memberName} is the super user for this group and cannot be removed.`,
    );
  }

  const memberToDelete: SecretSantaGroup = {
    memberName: member.memberName,
    groupID: input.groupID,
  };

  return removeSecretSantaGroupRepo([memberToDelete]);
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

  const existingMembersForGroup = await getMembersFromGroupIDRepo(
    input.groupID,
  );

  if (existingMembersForGroup.length > 1) {
    throw new HttpError(400, `Group ${input.groupID} already has members.`);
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
        accountStatus: 'AUTO_VERIFIED',
      };
    },
  );

  let adminMember = buildMembers[0];
  if ((buildMembers[0].admin = true)) {
    buildMembers.splice(0, 1);
  }

  await setupSecretSantaGroupRepo({ members: buildMembers });

  const membersSetup = buildMembers.map((member) => ({
    memberName: member.memberName,
    email: member.email,
    groupID: input.groupID,
  }));

  return [
    {
      memberName: adminMember.memberName,
      email: adminMember.email,
      groupID: input.groupID,
    },
    ...membersSetup,
  ];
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
  const emailBody = buildMembersWelcomeEmail(
    {
      members: [{ ...member, groupName: input.groupID }],
    },
    {
      from: process.env.SENDER_EMAIL!,
      reply_to: process.env.REPLY_TO_EMAIL!,
      subject: `🎁 Your Secret Santa details are ready`,
    },
  );

  return sendEmails([emailBody]).then(() => {
    return setEmailSentRepo(input.memberName, input.groupID);
  });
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
      groupName: input.groupID,
    }),
  );

  const emailBody = buildMembersWelcomeEmail(
    {
      members,
    },
    {
      from: process.env.SENDER_EMAIL!,
      reply_to: process.env.REPLY_TO_EMAIL!,
      subject: `🎁 Your Secret Santa details are ready`,
    },
  );

  console.log('EMAIL BODY', emailBody);

  return sendEmails([emailBody]).then(() => {
    return Promise.all(
      members.map((member) =>
        setEmailSentRepo(member.memberName, input.groupID),
      ),
    );
  });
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
