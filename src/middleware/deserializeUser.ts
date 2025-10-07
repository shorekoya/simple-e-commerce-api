import { get } from 'lodash';
import { Request, Response, NextFunction } from 'express';
import { verifyJwt } from '../utils/jwt.utils';
import { reIssueAccessToken } from '../service/sessionService';

const deserializeUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Extract access token from Authorization header
  let accessToken = get(req, 'headers.authorization', '');
  if (Array.isArray(accessToken)) accessToken = accessToken[0];
  accessToken = accessToken.replace(/^Bearer\s/, '');

  // Extract refresh token from custom header
  let refreshToken = get(req, 'headers.x-refresh-token');
  if (Array.isArray(refreshToken)) refreshToken = refreshToken[0];

  if (!accessToken && !refreshToken) {
    return next();
  }

  // Verify access token
  const { decoded, expired } = accessToken
    ? verifyJwt(accessToken)
    : { decoded: null, expired: true };

  if (decoded) {
    res.locals.user = decoded;
    return next();
  }

  // Access token expired, try to re-issue using refresh token
  if (expired && refreshToken) {
    const tokenObj = await reIssueAccessToken({ refreshToken });

    if (tokenObj && 'accessToken' in tokenObj) {
      res.setHeader('x-access-token', tokenObj.accessToken);

      const result = verifyJwt(tokenObj.accessToken);
      res.locals.user = result.decoded;
    }
  }

  return next();
};

export default deserializeUser;
