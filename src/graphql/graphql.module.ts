import path from 'node:path';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import depthLimit from 'graphql-depth-limit';
import './graphql.enums';
import {
  createComplexityPlugin,
  DEFAULT_MAX_COMPLEXITY,
} from './plugins/complexity.plugin';
import { UsersModule } from '../users/users.module';
import { AppointmentsModule } from '../appointments/appointments.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { SpecialistsModule } from '../specialists/specialists.module';
import { ServicesModule } from '../services/services.module';
import { UsersResolver } from './resolvers/users.resolver';
import { AppointmentsResolver } from './resolvers/appointments.resolver';
import { ReviewsResolver } from './resolvers/reviews.resolver';
import { SpecialistsResolver } from './resolvers/specialists.resolver';
import { ServicesResolver } from './resolvers/services.resolver';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      path: '/graphql',
      autoSchemaFile: path.join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      graphiql: true,
      validationRules: [depthLimit(10)],
      plugins: [createComplexityPlugin(DEFAULT_MAX_COMPLEXITY)],
      context: ({ req, res }) => ({ req, res }),
    }),
    UsersModule,
    AppointmentsModule,
    ReviewsModule,
    SpecialistsModule,
    ServicesModule,
  ],
  providers: [
    UsersResolver,
    AppointmentsResolver,
    ReviewsResolver,
    SpecialistsResolver,
    ServicesResolver,
  ],
})
export class GraphqlModule {}
