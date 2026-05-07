import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Request, Response } from 'express';

function prismaP2025Message(meta: unknown): string {
  const modelName =
    meta && typeof meta === 'object' && 'modelName' in meta
      ? String((meta as { modelName: string }).modelName)
      : '';
  const byModel: Record<string, string> = {
    User: 'User not found',
    Review: 'Review not found',
    Appointment: 'Appointment not found',
    ContactRequest: 'Contact request not found',
  };
  return byModel[modelName] ?? 'Resource not found';
}

function prismaP2002Message(meta: unknown): string {
  if (!meta || typeof meta !== 'object') {
    return 'Resource already exists';
  }
  const targets = Array.isArray((meta as { target?: string[] }).target)
    ? (meta as { target: string[] }).target
    : [];
  const joined = targets.join(' ').toLowerCase();
  if (joined.includes('email')) {
    return 'Email is already in use';
  }
  return 'Resource already exists';
}

@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (host.getType() !== 'http') {
      throw exception;
    }

    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (response.headersSent) {
      console.error(
        '[AppExceptionFilter] headers already sent, skipping response:',
        exception,
      );
      return;
    }

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const errorResponse = exception.getResponse();
      if (typeof errorResponse === 'string') {
        message = errorResponse;
      } else if (
        typeof errorResponse === 'object' &&
        errorResponse &&
        'message' in errorResponse
      ) {
        message = (errorResponse as { message: string | string[] }).message;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === 'P2025') {
        status = HttpStatus.NOT_FOUND;
        message = prismaP2025Message(exception.meta);
      } else if (exception.code === 'P2002') {
        status = HttpStatus.CONFLICT;
        message = prismaP2002Message(exception.meta);
      } else if (exception.code === 'P2003') {
        status = HttpStatus.BAD_REQUEST;
        message = 'Foreign key constraint failed';
      }
    } else if (exception instanceof Prisma.PrismaClientValidationError) {
      status = HttpStatus.BAD_REQUEST;
      message = exception.message.replace(/\n/g, ' ').slice(0, 500);
    }

    const isApiRequest = request.url.startsWith('/api/');
    if (isApiRequest) {
      response.status(status).json({
        statusCode: status,
        message,
        path: request.url,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const printableMessage = Array.isArray(message)
      ? message.join(', ')
      : message;
    response
      .status(status)
      .type('html')
      .send(
        `<!doctype html><html lang="ru"><head><meta charset="utf-8"><title>Error ${status}</title></head><body><h1>Ошибка ${status}</h1><p>${printableMessage}</p></body></html>`,
      );
  }
}
