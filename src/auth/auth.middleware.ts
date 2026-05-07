import { Injectable, NestMiddleware } from '@nestjs/common';
import Session from 'supertokens-node/recipe/session';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    let session: Awaited<ReturnType<typeof Session.getSession>> | undefined;

    try {
      session = await Session.getSession(req as any, res as any, {
        sessionRequired: false,
      });
    } catch {
      session = undefined;
    }

    if (!session) {
      return res.redirect(
        302,
        '/login?next=' + encodeURIComponent(req.originalUrl),
      );
    }

    next();
  }
}
