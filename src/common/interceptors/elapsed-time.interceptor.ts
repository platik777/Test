import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import type { Request, Response } from 'express';
import { map, Observable } from 'rxjs';

@Injectable()
export class ElapsedTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ElapsedTimeInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startedAt = process.hrtime.bigint();
    const type = context.getType<'http' | 'graphql'>();

    return next.handle().pipe(
      map((data) => {
        const elapsedMs =
          Number(process.hrtime.bigint() - startedAt) / 1_000_000;
        const elapsedTime = elapsedMs.toFixed(2);

        if (type === 'http') {
          const request = context.switchToHttp().getRequest<Request>();
          const response = context.switchToHttp().getResponse<Response>();
          const url = request.originalUrl ?? request.url;
          const isHtmlRequest =
            request.headers.accept?.includes('text/html') ?? false;

          this.logger.log(
            `${request.method} ${url} handled in ${elapsedTime} ms`,
          );

          if (response.headersSent) {
            return data;
          }

          if (
            isHtmlRequest &&
            data &&
            typeof data === 'object' &&
            !Array.isArray(data)
          ) {
            return {
              ...(data as Record<string, unknown>),
              serverElapsedTimeMs: elapsedTime,
            };
          }

          response.setHeader('X-Elapsed-Time', `${elapsedTime}ms`);
          return data;
        }

        if (type === 'graphql') {
          const gqlContext = GqlExecutionContext.create(context).getContext<{
            res?: Response;
          }>();
          gqlContext.res?.setHeader('X-Elapsed-Time', `${elapsedTime}ms`);
          this.logger.log(`GraphQL operation handled in ${elapsedTime} ms`);
        }

        return data;
      }),
    );
  }
}