import { Context, Next } from 'koa';

import { User } from '../types/appState';

interface ContextState {
  user: User;
}

const requireUserOwnership = async (
  ctx: Context & { state: ContextState },
  next: Next,
) => {
  const authenticatedUsername = ctx.state.user?.memberName;
  const paramMemberName = ctx.params.memberName;

  if (!authenticatedUsername) {
    ctx.throw(401, 'Authentication required');
  }

  if (authenticatedUsername !== paramMemberName) {
    ctx.throw(
      403,
      `Logged in user with member name '${authenticatedUsername}' is not the allowed to request resource for member name '${paramMemberName}'`,
    );
  }

  await next();
};

export default requireUserOwnership;
