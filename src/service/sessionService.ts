import { FilterQuery, UpdateQuery } from 'mongoose';
import Session, { SessionDocument } from '../models/sessionModel';
import { signJwt, verifyJwt } from '../utils/jwt.utils';
import { get } from 'lodash';
import { findUser } from './userService';
import config from 'config';

export async function createSession(userId: string, userAgent: string) {
  try {
    const session = await Session.create({ user: userId, userAgent });
    return session.toJSON();
  } catch (error: any) {
    throw error;
  }
}

export async function findSessions(query: FilterQuery<SessionDocument>) {
  return Session.find(query).lean();
}

export async function updateSession(
  query: FilterQuery<SessionDocument>,
  update: UpdateQuery<SessionDocument>
) {
  return Session.updateOne(query, update);
}

export async function reIssueAccessToken({
  refreshToken,
}: {
  refreshToken: string;
}) {
  try {
    const { decoded } = verifyJwt(refreshToken);

    if (!decoded || !get(decoded, '_id'))
      throw new Error('Invalid refresh token');

    const session = await Session.findById(get(decoded, '_id'));

    if (!session || !session.valid) return false;

    const user = await findUser({ _id: session.user });

    if (!user) return false;

    const accessToken = signJwt(
      { userId: user._id, session: session._id },
      { expiresIn: config.get<string>('accessTokenTtl') as any }
    );

    return { accessToken };
  } catch (error: any) {
    throw error;
  }
}
