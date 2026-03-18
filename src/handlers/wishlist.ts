import { RouterContext } from '@koa/router';
import { Middleware } from 'koa';

import { AppState } from '@mytypes/appState';
import { GiftIdea } from '@mytypes/secretSanta';
import {
  addExclusionForMember,
  addGiftIdeasForMember,
  getGiftIdeasForMember,
} from '@services/wishlist.service';

interface ParamsWithMemberAndGroupID {
  groupID: string;
  memberName: string;
}

export const getGiftIdeas: Middleware<AppState> = async (ctx) => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;

  ctx.body = await getGiftIdeasForMember({
    memberName,
    groupID,
  });
};

interface AddGiftIdeasParams {
  memberName: string;
  groupID: string;
}

interface AddGiftIdeasBody {
  giftIdeas: GiftIdea[];
}

type AddGiftIdeasContext = RouterContext<AddGiftIdeasParams, AppState> & {
  request: {
    body: AddGiftIdeasBody;
  };
};

export const addGiftIdeas: Middleware<AppState> = async (
  ctx,
): Promise<void> => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;
  const { giftIdeas } = ctx.request.body as AddGiftIdeasBody;

  if (!giftIdeas || giftIdeas.length < 1) {
    ctx.throw(400, 'At least one gift idea is required');
  }

  ctx.body = await addGiftIdeasForMember({
    memberName,
    groupID,
    giftIdeas,
  });
};

interface AddExclusionsParams {
  memberName: string;
  groupID: string;
}

interface AddExclusionsBody {
  exclusions: string[];
}

type AddExclusionsContext = RouterContext<AddExclusionsParams, AppState> & {
  request: {
    body: AddExclusionsBody;
  };
};

export const addExclusions: Middleware<AppState> = async (
  ctx,
): Promise<void> => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;
  const { exclusions } = ctx.request.body as AddExclusionsBody;

  if (!exclusions || exclusions.length < 1) {
    ctx.throw(400, 'At least one exclusion is required');
  }

  ctx.body = await addExclusionForMember({
    memberName,
    groupID,
    exclusions,
  });
};
