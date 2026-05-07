import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { createHash } from 'node:crypto';
import { EMPTY, Observable, of, switchMap } from 'rxjs';
import { stableStringify } from '../utils/stable-stringify';

@Injectable()
export class ETagInterceptor implements NestInterceptor {
  private isEtagMatched(ifNoneMatch: string | string[] | undefined, currentEtag: string) {
    if (!ifNoneMatch) {
      return false;
    }

    const raw = Array.isArray(ifNoneMatch) ? ifNoneMatch.join(',') : ifNoneMatch;
    if (raw.trim() === '*') {
      return true;
    }

    const normalize = (value: string) => value.trim().replace(/^W\//, '');
    const expected = normalize(currentEtag);
    const candidates = raw.split(',').map((part) => normalize(part));
    return candidates.includes(expected);
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType<'http' | 'graphql'>() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const route = request.originalUrl ?? request.url;
    const isRestApiGet = request.method === 'GET' && route.startsWith('/api/');

    if (!isRestApiGet) {
      return next.handle();
    }

    return next.handle().pipe(
      switchMap((body) => {
        const serializedBody = stableStringify(body);
        const hash = createHash('sha1').update(serializedBody).digest('hex');
        const eTag = `"${hash}"`;

        response.setHeader('ETag', eTag);
        const ifNoneMatch = request.headers['if-none-match'];

        if (this.isEtagMatched(ifNoneMatch, eTag)) {
          response.status(304).end();
          return EMPTY;
        }

        return of(body);
      }),
    );
  }
}
