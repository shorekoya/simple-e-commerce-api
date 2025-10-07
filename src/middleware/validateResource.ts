import { ZodObject, ZodSchema } from 'zod';
import { Request, Response, NextFunction } from 'express';

const validateResource =
  (schema: ZodSchema | ZodObject<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        ...req.body,
        ...req.params,
        ...req.query,
      });
      next();
    } catch (e: any) {
      return res.status(400).json({
        error: 'Validation failed',
        details: e.errors,
      });
    }
  };

export default validateResource;
