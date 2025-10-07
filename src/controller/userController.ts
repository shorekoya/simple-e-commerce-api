import e, { Request, Response } from 'express';
import logger from '../utils/logger';
import { createUser } from '../service/userService';
import { CreateUserInput } from '../schema/userSchema';

export async function createUserHandler(
  req: Request<{}, {}, CreateUserInput>,
  res: Response
) {
  try {
    const user = await createUser(req.body);

    // remove sensitive data
    const userObj = user.toJSON ? user.toJSON() : user;
    const { password, ...safeUser } = userObj;

    return res
      .status(201)
      .json({ message: 'User created successfully', user: safeUser });
  } catch (error: any) {
    logger.error(`Error creating user: ${error.message}`);

    // Handle duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(409).json({
        error: `User  already exists. Please use a different ${field}.`,
      });
    }

    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
