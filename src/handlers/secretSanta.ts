import { Middleware } from 'koa';

import { AppState } from '../types/appState';

interface ParamsWithMemberAndGroupID {
  groupID: string;
  memberName: string;
}

export const getSecretSanta: Middleware<AppState> = async (ctx) => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;

  // Dynamic import ensures Jest mocks are used
  const { getMySecretSanta } = await import('@services/secretSanta.service');

  ctx.body = await getMySecretSanta({ memberName, groupID });
};

export const setSecretSantaRevealed: Middleware<AppState> = async (ctx) => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;

  const { setSecretSantaRevealedFlag } =
    await import('@services/secretSanta.service');

  await setSecretSantaRevealedFlag({ memberName, groupID });

  ctx.status = 204;
};

export const getSecretSantaRevealed: Middleware<AppState> = async (ctx) => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;

  const { getSecretSantaRevealedFlag } =
    await import('@services/secretSanta.service');

  ctx.body = await getSecretSantaRevealedFlag({ memberName, groupID });
};

/// DELETE BELOW ONCE TESTS PASS
// import { Middleware } from 'koa';
// import { AppState } from '../types/appState';
// import {
//   getMySecretSanta,
//   getSecretSantaRevealedFlag,
//   setSecretSantaRevealedFlag,
// } from '@services/secretSanta.service';

// export const getSecretSanta: Middleware<AppState> = async (ctx) => {
//   const { memberName, groupID } = ctx.params;

//   ctx.body = await getMySecretSanta({ memberName, groupID });
// };

// export const setSecretSantaRevealed: Middleware<AppState> = async (ctx) => {
//   const { memberName, groupID } = ctx.params;

//   await setSecretSantaRevealedFlag({ groupID, memberName });

//   ctx.status = 204;
// };

// export const getSecretSantaRevealed: Middleware<AppState> = async (ctx) => {
//   const { memberName, groupID } = ctx.params;
//   console.log('SHOULD NOT SEE THIS');

//   ctx.body = await getSecretSantaRevealedFlag({ memberName, groupID });
// };
