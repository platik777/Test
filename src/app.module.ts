import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { SpecialistsModule } from './specialists/specialists.module';
import { ServicesModule } from './services/services.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { ReviewsModule } from './reviews/reviews.module';
import { GraphqlModule } from './graphql/graphql.module';
import { AuthModule } from './auth/auth.module';
import { AuthMiddleware } from './auth/auth.middleware';

@Module({
  imports: [
    AuthModule.forRoot({
      connectionUri: process.env.SUPERTOKENS_CONNECTION_URI ?? '',
      apiKey: process.env.SUPERTOKENS_API_KEY,
      appName: process.env.SUPERTOKENS_APP_NAME ?? 'Точка опоры',
      apiDomain: process.env.SUPERTOKENS_API_DOMAIN ?? 'http://localhost:3000',
      websiteDomain:
        process.env.SUPERTOKENS_WEBSITE_DOMAIN ?? 'http://localhost:3000',
    }),
    GraphqlModule,
    PrismaModule,
    UsersModule,
    SpecialistsModule,
    ServicesModule,
    AppointmentsModule,
    ReviewsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes(
        { path: 'appointments/add', method: RequestMethod.GET },
        { path: 'appointments/add', method: RequestMethod.POST },
      );
  }
}
