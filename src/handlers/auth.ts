import { Middleware } from 'koa';

import { AppState } from '@mytypes/appState';
import { validateUserService } from '@services/auth.service';

export const login: Middleware<AppState> = async (ctx): Promise<void> => {
  const data = ctx.request.body as {
    memberName: string;
    groupID: string;
    passphrase: string;
  };
  const tokenResponse = await validateUserService({ ...data });

  ctx.status = 200;
  ctx.body = tokenResponse;
};
