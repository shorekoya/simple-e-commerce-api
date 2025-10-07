import { z } from 'zod';

/**
 * @openapi
 * components:
 *   schemas:
 *     CreateProductInput:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - price
 *         - imageUrl
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *           minLength: 120
 *         price:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *         imageUrl:
 *           type: string
 *     UpdateProductInput:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - price
 *         - imageUrl
 *         - productId
 *       properties:
 *         title:
 *           type: string
 *         description:
 *           type: string
 *           minLength: 120
 *         price:
 *           type: number
 *           minimum: 0
 *           exclusiveMinimum: true
 *         imageUrl:
 *           type: string
 *         productId:
 *           type: string
 *     Product:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         price:
 *           type: number
 *         imageUrl:
 *           type: string
 *         user:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */
export const createProductSchema = z.object({
  title: z.string().nonempty('Title is required'),
  description: z
    .string()
    .nonempty('Description is required')
    .min(120, 'Should be at least 120 characters long'),
  price: z.number().refine((val) => val > 0, {
    message: 'Price must be greater than 0',
  }),
  imageUrl: z.string().nonempty('Image URL is required'),
});

export const updateProductSchema = z.object({
  title: z.string().nonempty('Title is required'),
  description: z
    .string()
    .nonempty('Description is required')
    .min(120, 'Should be at least 120 characters long'),
  price: z.number().refine((val) => val > 0, {
    message: 'Price must be greater than 0',
  }),
  imageUrl: z.string().nonempty('Image URL is required'),
  productId: z.string().nonempty('productId is required'),
});

export const deleteProductSchema = z.object({
  productId: z.string().nonempty('productId is required'),
});

export const getProductSchema = z.object({
  productId: z.string().nonempty('productId is required'),
});

export type createProductInput = z.infer<typeof createProductSchema>;
export type updateProductInput = z.infer<typeof updateProductSchema>;
export type getProductInput = z.infer<typeof getProductSchema>;
export type deleteProductInput = z.infer<typeof deleteProductSchema>;
