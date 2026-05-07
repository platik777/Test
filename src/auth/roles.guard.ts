import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { UserRole } from '@prisma/client';
import { ROLES_KEY } from './decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles || requiredRoles.length === 0) return true;

    let user: { role: UserRole } | undefined;

    if (context.getType<string>() === 'graphql') {
      const gqlCtx = GqlExecutionContext.create(context);
      const req = gqlCtx.getContext<{ req: Record<string, unknown> }>().req;
      user = req?.['user'] as { role: UserRole } | undefined;
    } else {
      user = context.switchToHttp().getRequest()['user'];
    }

    if (!user) {
      throw new ForbiddenException('Доступ запрещён');
    }

    if (!requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        `Доступ запрещён. Требуется роль: ${requiredRoles.join(', ')}`,
      );
    }

    return true;
  }
}
