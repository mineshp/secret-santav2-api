import { RouterContext } from '@koa/router';
import { Middleware } from 'koa';

import { AppState } from '@mytypes/appState';
import { GiftIdea } from '@mytypes/secretSanta';
import {
  updateExclusionForMember,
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

interface UpdateExclusionsParams {
  memberName: string;
  groupID: string;
}

interface UpdateExclusionsBody {
  exclusions: string[];
}

type UpdateExclusionsContext = RouterContext<
  UpdateExclusionsParams,
  AppState
> & {
  request: {
    body: UpdateExclusionsBody;
  };
};

export const updateExclusions: Middleware<AppState> = async (
  ctx,
): Promise<void> => {
  const { memberName, groupID } = ctx.params as ParamsWithMemberAndGroupID;

  const { exclusions } = ctx.request.body as UpdateExclusionsBody;

  if (!exclusions) {
    ctx.throw(400, 'Exclusions are required');
  }

  ctx.body = await updateExclusionForMember({
    memberName,
    groupID,
    exclusions,
  });
};
