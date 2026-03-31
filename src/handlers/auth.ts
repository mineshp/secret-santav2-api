import { Middleware } from 'koa';

import { AppState } from '@mytypes/appState';
import {
  validateSignupAndCreateAdmin,
  validateUserService,
  verifyAdminEmail,
} from '@services/auth.service';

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

export const signup: Middleware<AppState> = async (ctx): Promise<void> => {
  const data = ctx.request.body as {
    memberName: string;
    groupID: string;
    email: string;
  };

  try {
    // Check if group already exists
    await validateSignupAndCreateAdmin(data);
    ctx.status = 200;
    ctx.body = { message: 'Signup successful' };
  } catch (err: unknown) {
    console.log(err);
    ctx.status = (err as { status: number }).status || 500;
    ctx.body = {
      message: (err as { message: string }).message || 'Signup failed.',
    };
    return;
  }
};

export const verifyAdmin: Middleware<AppState> = async (ctx): Promise<void> => {
  const { token } = ctx.query as { token: string };

  if (!token) {
    ctx.status = 400;
    ctx.body = { message: 'Missing token' };
    return;
  }

  try {
    await verifyAdminEmail({ token });
    // TODO: Improvement return 302 and redirect to frontend page instead of returning 200 with message
    ctx.status = 200;
    ctx.body = { message: 'Verification successful' };
  } catch (err: unknown) {
    console.log(err);
    ctx.status = (err as { status: number }).status || 500;
    ctx.body = {
      message: (err as { message: string }).message || 'Verification failed.',
    };
    return;
  }
};
