import { Context, Next } from 'koa';

import { User } from '../types/appState';

interface ContextState {
  user: User;
}

const requireAdminUser = async (
  ctx: Context & { state: ContextState },
  next: Next,
) => {
  const user = ctx.state.user;

  if (user.admin) {
    await next();
    return;
  }
  // Required as the status does not get set to 401 without it.
  // Defaults to 404 otherwise.
  ctx.status = 401;
  return ctx.throw(
    401,
    'Unauthorised access to resource, user is required to be an admin',
  );
};

export default requireAdminUser;
