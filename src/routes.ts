import { Express, Request, Response } from 'express';
import { createUserHandler } from './controller/userController';
import validateResource from './middleware/validateResource';
import { createUserSchema } from './schema/userSchema';
import {
  getUserSessionsHandler,
  deleteSessionHandler,
  createSessionHandler,
} from './controller/sessionController';
import { createSessionSchema } from './schema/sessionSchema';
import deserializeUser from './middleware/deserializeUser';
import requireUser from './middleware/requireUser';
import {
  createProductSchema,
  deleteProductSchema,
  getProductSchema,
  updateProductSchema,
} from './schema/productSchema';
import {
  createProductHandler,
  deleteProductHandler,
  getProductHandler,
  updateProductHandler,
} from './controller/productController';

function routes(app: Express) {
  /**
   * @openapi
   * /healthcheck:
   *   get:
   *     tags:
   *       - Healthcheck
   *     description: Health check endpoint
   *     responses:
   *       200:
   *         description: Service is healthy
   */
  app.get('/healthcheck', (req: Request, res: Response) => {
    res.sendStatus(200);
  });

  /**
   * @openapi
   * /api/users:
   *   post:
   *     tags:
   *       - Users
   *     summary: Create a new user
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateUserInput'
   *     responses:
   *       200:
   *         description: User created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/CreateUserResponse'
   *       409:
   *         description: User already exists
   *       400:
   *         description: Bad request
   */
  app.post('/api/users', validateResource(createUserSchema), createUserHandler);

  /**
   * @openapi
   * /api/sessions:
   *   post:
   *     tags:
   *       - Sessions
   *     summary: Create a new session (login)
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateSessionInput'
   *     responses:
   *       200:
   *         description: Session created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/SessionResponse'
   *       401:
   *         description: Invalid email or password
   *       500:
   *         description: Internal server error
   */
  app.post(
    '/api/sessions',
    validateResource(createSessionSchema),
    createSessionHandler
  );

  app.use(deserializeUser);

  /**
   * @openapi
   * /api/sessions:
   *   get:
   *     tags:
   *       - Sessions
   *     summary: Get user's active sessions
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: User sessions retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/UserSession'
   *       401:
   *         description: User not authenticated
   */
  app.get('/api/sessions', requireUser, getUserSessionsHandler);

  /**
   * @openapi
   * /api/sessions:
   *   delete:
   *     tags:
   *       - Sessions
   *     summary: Delete current session (logout)
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Session deleted successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 accessToken:
   *                   type: null
   *                 refreshToken:
   *                   type: null
   */
  app.delete('/api/sessions', requireUser, deleteSessionHandler);

  /**
   * @openapi
   * /api/products:
   *   post:
   *     tags:
   *       - Products
   *     summary: Create a new product
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/CreateProductInput'
   *     responses:
   *       200:
   *         description: Product created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Product'
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden
   */
  app.post(
    '/api/products',
    [requireUser, validateResource(createProductSchema)],
    createProductHandler
  );

  /**
   * @openapi
   * /api/products/{productId}:
   *   put:
   *     tags:
   *       - Products
   *     summary: Update a product
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: productId
   *         required: true
   *         schema:
   *           type: string
   *         description: ID of the product to update
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/UpdateProductInput'
   *     responses:
   *       200:
   *         description: Product updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Product'
   *       403:
   *         description: Forbidden - User does not own this product
   *       404:
   *         description: Product not found
   */
  app.put(
    '/api/products/:productId',
    [requireUser, validateResource(updateProductSchema)],
    updateProductHandler
  );

  /**
   * @openapi
   * /api/products/{productId}:
   *   get:
   *     tags:
   *       - Products
   *     summary: Get a product by ID
   *     parameters:
   *       - in: path
   *         name: productId
   *         required: true
   *         schema:
   *           type: string
   *         description: ID of the product to get
   *     responses:
   *       200:
   *         description: Product found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Product'
   *       404:
   *         description: Product not found
   */
  app.get(
    '/api/products/:productId',
    validateResource(getProductSchema),
    getProductHandler
  );

  /**
   * @openapi
   * /api/products/{productId}:
   *   delete:
   *     tags:
   *       - Products
   *     summary: Delete a product
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: productId
   *         required: true
   *         schema:
   *           type: string
   *         description: ID of the product to delete
   *     responses:
   *       200:
   *         description: Product deleted successfully
   *       403:
   *         description: Forbidden - User does not own this product
   *       404:
   *         description: Product not found
   */
  app.delete(
    '/api/products/:productId',
    [requireUser, validateResource(deleteProductSchema)],
    deleteProductHandler
  );
}

export default routes;
