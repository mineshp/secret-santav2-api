import { Router } from '@koa/router';
import Koa from 'koa';
import bodyParser from 'koa-bodyparser';

import { AppState } from '@mytypes/appState';

import { healthCheck, secretSantaQuotes } from './handlers';
import {
  getMembersFromSecretSantaGroup,
  initiateSecretSantaDraw,
  removeSecretSantaGroup,
  removeSecretSantaGroupMember,
  sendSecretSantaEmailToMember,
  sendSecretSantaEmailToMembers,
  setupNewSecretSantaGroup,
} from './handlers/admin';
import { login, signup, verifyAdmin } from './handlers/auth';
import {
  getSecretSanta,
  getSecretSantaRevealed,
  setSecretSantaRevealed,
} from './handlers/secretSanta';
import {
  updateExclusions,
  addGiftIdeas,
  getGiftIdeas,
} from './handlers/wishlist';
import errorHandler from './middleware/errorHandler';
import requireAdminUser from './middleware/requireAdminUser';
import requireAuthorisedUser from './middleware/requireAuthorisedUser';
import requireUserOwnership from './middleware/requireUserOwnership';
import { verify } from 'crypto';

const app = new Koa();
const router = new Router<AppState>();

app.use(bodyParser());

router.get('/api/health', healthCheck);
router.get('/api/displayQuotes', secretSantaQuotes);

// Auth routes
router.post('/api/user/signup', signup);
router.post('/api/user/login', login);
router.get('/api/user/verify', verifyAdmin);

// Wishlist routes
router.get(
  '/api/giftIdeas/:memberName/:groupID',
  requireAuthorisedUser,
  getGiftIdeas,
);
router.put(
  '/api/giftIdeas/:memberName/:groupID',
  requireAuthorisedUser,
  requireUserOwnership,
  addGiftIdeas,
);
router.put(
  '/api/exclusions/:memberName/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  updateExclusions,
);

// Admin routes, user requires admin permission to access
router.get(
  '/api/admin/draw/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  initiateSecretSantaDraw,
);
router.get(
  '/api/admin/sendEmail/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  sendSecretSantaEmailToMembers,
);
router.get(
  '/api/admin/sendEmail/:groupID/:memberName',
  requireAuthorisedUser,
  requireAdminUser,
  sendSecretSantaEmailToMember,
);
router.get(
  '/api/admin/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  getMembersFromSecretSantaGroup,
);
router.post(
  '/api/admin/setup/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  setupNewSecretSantaGroup,
);
router.delete(
  '/api/admin/:groupID/:memberName',
  requireAuthorisedUser,
  requireAdminUser,
  removeSecretSantaGroupMember,
);

router.delete(
  '/api/admin/:groupID',
  requireAuthorisedUser,
  requireAdminUser,
  removeSecretSantaGroup,
);

// Secret Santa home reveal routes
router.get(
  '/api/reveal/:memberName/:groupID',
  requireAuthorisedUser,
  getSecretSanta,
);
router.get(
  '/api/reveal/:memberName/:groupID/status',
  requireAuthorisedUser,
  getSecretSantaRevealed,
);
router.put(
  '/api/reveal/:memberName/:groupID/status',
  requireAuthorisedUser,
  setSecretSantaRevealed,
);

app.use(errorHandler);

// eslint-disable-next-line no-unused-vars
app.on('error', (err: { status: number; message: string }, _ctx) => {
  console.log('API error', `${err.status}: ${err.message}`);
  // console.log('Error received', err); // Uncomment for debugging
  // console.log('Context object', ctx); // Uncomment for debugging
});

app.use(router.routes());
app.use(router.allowedMethods());

export default app;
