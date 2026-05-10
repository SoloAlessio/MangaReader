// src/services/suwayomi/client.ts — wrapper graphql-request + error class
import { GraphQLClient } from 'graphql-request';
import { SUWAYOMI_GRAPHQL_ENDPOINT } from '@/lib/constants';

export class SuwayomiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
    this.name = 'SuwayomiError';
  }
}

const gqlClient = new GraphQLClient(SUWAYOMI_GRAPHQL_ENDPOINT, {
  // Suwayomi locale non richiede credenziali.
});

/**
 * Esegue una query/mutation GraphQL contro Suwayomi.
 * Wrappa gli errori in SuwayomiError per uniformità con il rest del codice.
 */
export async function suwRequest<T>(
  document: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  try {
    return await gqlClient.request<T>(document, variables);
  } catch (err) {
    const e = err as { response?: { status?: number }; message?: string };
    throw new SuwayomiError(
      e.message ?? 'Suwayomi request failed',
      e.response?.status,
    );
  }
}
