import jwt, { SignOptions } from 'jsonwebtoken';
import config from 'config';

interface JwtPayload {
  [key: string]: any;
}

export function signJwt(payload: JwtPayload, options?: SignOptions) {
  return jwt.sign(payload, config.get<string>('jwtSecret'), {
    algorithm: 'HS256',
    expiresIn: options?.expiresIn || '15m',
  });
}

export function verifyJwt<T = JwtPayload>(
  token: string
): { decoded: T | null; expired: boolean } {
  try {
    const decoded = jwt.verify(token, config.get<string>('jwtSecret')) as T;
    return { decoded, expired: false };
  } catch (err: any) {
    return { decoded: null, expired: err?.name === 'TokenExpiredError' };
  }
}
