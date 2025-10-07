import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateUserInput:
 *       type: object
 *       required:
 *         - email
 *         - name
 *         - password
 *         - passwordConfirmation
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *         name:
 *           type: string
 *           minLength: 2
 *           maxLength: 100
 *         password:
 *           type: string
 *           minLength: 6
 *         passwordConfirmation:
 *           type: string
 *           minLength: 6
 *     CreateUserResponse:
 *       type: object
 *       properties:
 *         email:
 *           type: string
 *         name:
 *           type: string
 *         createdAt:
 *           type: string
 *         updatedAt:
 *           type: string
 */

export const createUserSchema = z
  .object({
    email: z.string().email('Not a valid email'),
    name: z.string().min(2, 'Name is required').max(100, 'Name too long'),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
    passwordConfirmation: z
      .string()
      .nonempty('Password confirmation is required'),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    path: ['passwordConfirmation'],
    message: 'Passwords do not match',
  });

export type CreateUserInput = z.infer<typeof createUserSchema>;
