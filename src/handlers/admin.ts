import { Middleware } from 'koa';

import { Member } from '@mytypes/admin';
import { AppState } from '@mytypes/appState';
import {
  getMembersFromGroup,
  initiateDraw,
  removeGroup,
  removeGroupMember,
  sendEmailToAllMembers,
  sendEmailToMember,
  setupGroup,
} from '@services/admin.service';
import Lambda from 'aws-sdk/clients/lambda';

interface ParamsWithGroupID {
  groupID: string;
}

interface ParamsWithMemberAndGroupID {
  groupID: string;
  memberName: string;
}

const initiateSecretSantaDraw: Middleware<AppState> = async (
  ctx,
): Promise<void> => {
  const { groupID } = ctx.params as ParamsWithGroupID;

  const drawCompletedAndEmailsSent = await initiateDraw({ groupID });
  if (drawCompletedAndEmailsSent) {
    ctx.status = 200;
  } else {
    ctx.throw(400, 'Draw failed, please try again!');
  }
};

const setupNewSecretSantaGroup: Middleware<AppState> = async (
  ctx,
): Promise<void> => {
  const { groupID } = ctx.params as ParamsWithGroupID;
  const members = ctx.request.body as Member[];

  ctx.body = await setupGroup({ groupID, members: members });
};

const removeSecretSantaGroup: Middleware<AppState> = async (ctx) => {
  const { groupID } = ctx.params as ParamsWithGroupID;
  const { ignoreAdmin } = ctx.query as { ignoreAdmin?: boolean };

  ctx.body = await removeGroup({
    groupID,
    ignoreAdmin,
  });
};

const removeSecretSantaGroupMember: Middleware<AppState> = async (ctx) => {
  const { groupID, memberName } = ctx.params as ParamsWithMemberAndGroupID;
  const user = ctx.state.user;

  if (!user) {
    ctx.status = 401;
    return ctx.throw(401, 'Unauthorised access to resource, user is required');
  }

  ctx.body = await removeGroupMember({
    user,
    groupID,
    memberName,
  });
};

const sendSecretSantaEmailToMembers: Middleware<AppState> = async (ctx) => {
  const { groupID } = ctx.params as ParamsWithGroupID;

  await sendEmailToAllMembers({ groupID });

  ctx.status = 200;
};

const sendSecretSantaEmailToMember: Middleware<AppState> = async (ctx) => {
  const { groupID, memberName } = ctx.params as ParamsWithMemberAndGroupID;

  await sendEmailToMember({ groupID, memberName });

  ctx.status = 200;
};

const getMembersFromSecretSantaGroup: Middleware<AppState> = async (ctx) => {
  const { groupID } = ctx.params as ParamsWithGroupID;

  const members = await getMembersFromGroup({ groupID });

  ctx.body = members;
};

export {
  initiateSecretSantaDraw,
  setupNewSecretSantaGroup,
  removeSecretSantaGroup,
  removeSecretSantaGroupMember,
  sendSecretSantaEmailToMember,
  sendSecretSantaEmailToMembers,
  getMembersFromSecretSantaGroup,
};
