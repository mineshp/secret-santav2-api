import { Middleware } from 'koa';

import { AppState } from '@mytypes/appState';

import {
  getHealthCheck,
  showRandomSantaQuotes,
} from '../services/index.service';

const healthCheck: Middleware<AppState> = async (ctx): Promise<void> => {
  ctx.body = await getHealthCheck();
};

const secretSantaQuotes: Middleware<AppState> = async (ctx): Promise<void> => {
  ctx.body = await showRandomSantaQuotes();
};

export { healthCheck, secretSantaQuotes };
