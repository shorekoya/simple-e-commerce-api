import e, { Request, Response } from 'express';
import config from 'config';
import type ms from 'ms';
import {
  createSession,
  findSessions,
  updateSession,
} from '../service/sessionService';
import { validatePassword } from '../service/userService';
import { signJwt } from '../utils/jwt.utils';

export async function createSessionHandler(req: Request, res: Response) {
  try {
    const user = await validatePassword(req.body);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const session = await createSession(
      user._id.toString(),
      req.get('user-agent') || ''
    );

    if (!session) {
      return res.status(500).json({ error: 'Could not create session' });
    }

    const accessToken = signJwt(
      { userId: user._id, session: session._id },
      { expiresIn: config.get<string>('accessTokenTtl') as any }
    );

    const refreshToken = signJwt(
      { sessionId: session._id },
      { expiresIn: config.get<string>('refreshTokenTtl') as any }
    );

    return res.status(200).json({ accessToken, refreshToken });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}

export async function getUserSessionsHandler(req: Request, res: Response) {
  const userId = res.locals.user?.userId; // not _id
  if (!userId) return res.status(401).json({ error: 'User not authenticated' });

  const sessions = await findSessions({ user: userId, valid: true });

  return res.status(200).json(sessions);
}

export async function deleteSessionHandler(req: Request, res: Response) {
  const sessionId = res.locals.user.session;

  await updateSession({ _id: sessionId }, { valid: false });

  return res.send({
    accessToken: null,
    refreshToken: null,
  });
}
