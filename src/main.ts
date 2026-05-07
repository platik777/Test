import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { join } from 'path';
import { AppModule } from './app.module';
import { AppExceptionFilter } from './common/filters/app-exception.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ElapsedTimeInterceptor } from './common/interceptors/elapsed-time.interceptor';
import { ETagInterceptor } from './common/interceptors/etag.interceptor';
import supertokens from 'supertokens-node';
import { middleware as supertokensMiddleware } from 'supertokens-node/framework/express';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const hbs = require('hbs');

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  const projectRoot = join(__dirname, '..', '..');

  app.useStaticAssets(join(projectRoot, 'public'), { index: false });
  app.setBaseViewsDir(join(projectRoot, 'views'));
  app.setViewEngine('hbs');

  hbs.registerPartials(join(projectRoot, 'views', 'partials'));

  app.use(supertokensMiddleware());

  app.enableCors({
    origin: process.env.WEBSITE_DOMAIN || 'http://localhost:3000',
    allowedHeaders: ['content-type', ...supertokens.getAllCORSHeaders()],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new AppExceptionFilter());
  app.useGlobalInterceptors(
    new ElapsedTimeInterceptor(),
    new ETagInterceptor(),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('M3311 REST API')
    .setDescription(
      'REST API. Authentication: SuperTokens session cookie (sAccessToken). Obtain via POST /auth/signin.',
    )
    .setVersion('1.0.0')
    .addCookieAuth(
      'sAccessToken',
      {
        type: 'apiKey',
        in: 'cookie',
        name: 'sAccessToken',
        description:
          'Session cookie issued by SuperTokens. Obtain via POST /auth/signin.',
      },
      'sAccessToken',
    )
    .build();
  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, swaggerDocument);

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();
