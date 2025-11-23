import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/error.util';
import { ResponseUtil } from '../utils/response.util';

export const errorHandler = (
  error: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (error instanceof AppError) {
    return ResponseUtil.error(res, error.message, error.statusCode);
  }

  // Prisma errors
  if (error.name === 'PrismaClientKnownRequestError') {
    const prismaError = error as any;

    if (prismaError.code === 'P2002') {
      return ResponseUtil.error(res, 'Resource already exists', 409);
    }

    if (prismaError.code === 'P2025') {
      return ResponseUtil.error(res, 'Resource not found', 404);
    }
  }

  // Validation errors (Zod)
  if (error.name === 'ZodError') {
    const zodError = error as any;
    return ResponseUtil.error(
      res,
      'Validation failed',
      400,
      zodError.errors
    );
  }

  // Log unexpected errors
  console.error('Unexpected error:', error);

  return ResponseUtil.error(res, 'Internal server error', 500);
};

export const notFound = (req: Request, res: Response) => {
  ResponseUtil.error(res, `Route ${req.originalUrl} not found`, 404);
};
