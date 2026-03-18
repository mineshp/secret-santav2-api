import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error('JWT_SECRET is not defined');
}

interface JwtPayload {
  memberName: string;
  email: string;
  admin: boolean;
}

const payload: JwtPayload = {
  memberName: 'minesh',
  email: 'test@example.com',
  admin: true,
}; // same secret your API uses

const token = jwt.sign(payload, jwtSecret, {
  expiresIn: '5h',
});

console.log('Generated JWT:');
console.log(token);
