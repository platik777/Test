import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import Session from 'supertokens-node/recipe/session';
import supertokens from 'supertokens-node';
import type { Request, Response } from 'express';
import { IS_PUBLIC_KEY } from './decorators/public.decorator';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    let req: Request;
    let res: Response;

    if (context.getType<string>() === 'graphql') {
      const gqlCtx = GqlExecutionContext.create(context);
      const ctx = gqlCtx.getContext<{ req: Request; res: Response }>();
      req = ctx.req;
      res = ctx.res;
    } else {
      req = context.switchToHttp().getRequest<Request>();
      res = context.switchToHttp().getResponse<Response>();
    }

    let session: Awaited<ReturnType<typeof Session.getSession>>;
    try {
      session = await Session.getSession(req as any, res as any, {
        sessionRequired: false,
      });
    } catch {
      throw new UnauthorizedException('Сессия недействительна или истекла');
    }

    if (!session) {
      throw new UnauthorizedException('Требуется аутентификация');
    }

    const supertokensUserId = session.getUserId();
    const stUser = await supertokens.getUser(supertokensUserId);
    const email = stUser?.loginMethods?.[0]?.email;

    if (!email) {
      throw new UnauthorizedException('Не удалось определить пользователя сессии');
    }

    let user = await this.usersService.findByEmail(email);
    if (!user) {
      user = await this.usersService.create({
        email,
        name: email.split('@')[0],
        password: `st-managed-${supertokensUserId}`,
      });
    }

    req['user'] = user;
    return true;
  }
}
