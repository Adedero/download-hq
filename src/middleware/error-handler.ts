/* eslint-disable @typescript-eslint/no-unused-vars */
import type { Request, Response, NextFunction } from "express";
import logger from "#src/lib/logger/index";
import { HttpException } from "#src/lib/http-exception";

export default function errorHandler(
  err: Error | HttpException,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof HttpException) {
    res.status(err.statusCode).json(err.toJSON());
    return;
  }
  logger.error("Unhandled error caught my error middleware:\n", err);
  /**
   * For production mode only
   * const serverError = HttpException.internal('Something went wrong');
   */
  const serverError = HttpException.INTERNAL(err.message);
  res.status(serverError.statusCode).json(serverError.toJSON());
}
