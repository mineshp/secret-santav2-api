import koaJwt from 'koa-jwt';

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error('JWT_SECRET must be set');
}

export default koaJwt({ secret });
