import type { ApolloServerPlugin } from '@apollo/server';
import { GraphQLError, Kind, type DocumentNode } from 'graphql';
import { getComplexity, simpleEstimator } from 'graphql-query-complexity';

export const DEFAULT_MAX_COMPLEXITY = 120;

/** Запросы интроспекции (GraphiQL «Docs») очень «тяжёлые» по числу полей — их нельзя резать лимитом сложности. */
function isIntrospectionDocument(document: DocumentNode): boolean {
  for (const def of document.definitions) {
    if (def.kind !== Kind.OPERATION_DEFINITION || !def.selectionSet) continue;
    for (const sel of def.selectionSet.selections) {
      if (sel.kind !== Kind.FIELD) continue;
      if (sel.name.value === '__schema' || sel.name.value === '__type') {
        return true;
      }
    }
  }
  return false;
}

export function createComplexityPlugin(
  maxComplexity: number = DEFAULT_MAX_COMPLEXITY,
): ApolloServerPlugin {
  return {
    async requestDidStart() {
      return {
        async didResolveOperation(requestContext) {
          if (isIntrospectionDocument(requestContext.document)) {
            return;
          }
          const complexity = getComplexity({
            schema: requestContext.schema,
            operationName: requestContext.request.operationName,
            query: requestContext.document,
            variables: requestContext.request.variables as Record<
              string,
              unknown
            >,
            estimators: [simpleEstimator({ defaultComplexity: 1 })],
          });
          if (complexity > maxComplexity) {
            throw new GraphQLError(
              `Слишком высокая сложность запроса: ${complexity}. Максимум: ${maxComplexity}`,
            );
          }
        },
      };
    },
  };
}
