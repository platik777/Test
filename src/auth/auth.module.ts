import { DynamicModule, Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import supertokens from 'supertokens-node';
import EmailPassword from 'supertokens-node/recipe/emailpassword';
import Session from 'supertokens-node/recipe/session';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';
import { UsersModule } from '../users/users.module';

export interface AuthModuleConfig {
  connectionUri: string;
  apiKey?: string;
  appName: string;
  apiDomain: string;
  websiteDomain: string;
}

export const AUTH_CONFIG = Symbol('AUTH_CONFIG');

@Global()
@Module({})
export class AuthModule {
  static forRoot(config: AuthModuleConfig): DynamicModule {
    supertokens.init({
      framework: 'express',
      supertokens: {
        connectionURI: config.connectionUri,
        ...(config.apiKey ? { apiKey: config.apiKey } : {}),
      },
      appInfo: {
        appName: config.appName,
        apiDomain: config.apiDomain,
        websiteDomain: config.websiteDomain,
        apiBasePath: '/auth',
        websiteBasePath: '/login',
      },
      recipeList: [
        EmailPassword.init(),
        Session.init({
          cookieSecure: process.env.NODE_ENV === 'production',
          cookieSameSite: 'lax',
          getTokenTransferMethod: () => 'cookie',
        }),
      ],
    });

    return {
      module: AuthModule,
      global: true,
      imports: [UsersModule],
      providers: [
        { provide: AUTH_CONFIG, useValue: config },
        { provide: APP_GUARD, useClass: AuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
      exports: [AUTH_CONFIG],
    };
  }
}
