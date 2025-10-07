import { FilterQuery } from 'mongoose';
import User, { UserDocument } from '../models/userModel';
import { CreateUserInput } from '../schema/userSchema';

export async function createUser(input: CreateUserInput) {
  try {
    const { passwordConfirmation, ...userData } = input;
    const user = await User.create(userData);
    return user;
  } catch (error: any) {
    throw error;
  }
}

export async function validatePassword({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  try {
    const user = await User.findOne({ email });
    if (!user) throw new Error('User not found');

    const isValid = await user.comparePassword(password);
    if (!isValid) throw new Error('Invalid password');

    return user;
  } catch (error: any) {
    throw error;
  }
}

export async function findUser(query: FilterQuery<UserDocument>) {
  return User.findOne(query).lean();
}
