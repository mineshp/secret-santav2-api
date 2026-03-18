import { Middleware } from 'koa';

import { Member } from '@mytypes/admin';
import { AppState } from '@mytypes/appState';
import {
  getMembersFromGroup,
  initiateDraw,
  removeGroup,
  sendEmailToAllMembers,
  sendEmailToMember,
  setupGroup,
} from '@services/admin.service';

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

  ctx.body = await removeGroup({
    groupID,
  });
};

const sendSecretSantaEmailToMembers: Middleware<AppState> = async (ctx) => {
  const { groupID } = ctx.params as ParamsWithGroupID;

  const response = await sendEmailToAllMembers({ groupID });

  ctx.body = (response as { Payload: unknown }).Payload;
};

const sendSecretSantaEmailToMember: Middleware<AppState> = async (ctx) => {
  const { groupID, memberName } = ctx.params as ParamsWithMemberAndGroupID;

  const response = await sendEmailToMember({ groupID, memberName });

  ctx.body = (response as { Payload: unknown }).Payload;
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
  sendSecretSantaEmailToMember,
  sendSecretSantaEmailToMembers,
  getMembersFromSecretSantaGroup,
};
