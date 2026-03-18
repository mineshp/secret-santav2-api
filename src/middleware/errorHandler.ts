import type { Context, Next } from 'koa';

interface HttpError extends Error {
  status?: number;
}

const errorHandler = async (ctx: Context, next: Next): Promise<void> => {
  try {
    await next();
  } catch (err: unknown) {
    if (err instanceof Error) {
      const httpError = err as HttpError;
      const status = httpError.status ?? 500;

      ctx.status = status;
      ctx.body = {
        message: err.message,
      };

      ctx.app.emit('error', err, ctx);
    } else {
      // Extremely defensive fallback
      ctx.status = 500;
      ctx.body = {
        message: 'Unknown error',
      };
    }
  }
};

export default errorHandler;
