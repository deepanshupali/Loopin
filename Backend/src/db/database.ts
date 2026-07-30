import { Kysely, PostgresDialect } from 'kysely';
import { Pool } from 'pg';
import type { DB } from './types';

/**
 * The application's typed database handle. Always refer to this alias rather
 * than `Kysely<DB>` so the generated schema type has exactly one entry point.
 */
export type LoopinDatabase = Kysely<DB>;

/** DI token for {@link LoopinDatabase}. */
export const DATABASE = 'DATABASE';

/**
 * Single place a Kysely instance is constructed. Used by both the Nest provider
 * and the migration CLI, which runs outside the Nest container.
 */
export function createDatabase(connectionString: string): LoopinDatabase {
  return new Kysely<DB>({
    dialect: new PostgresDialect({
      pool: new Pool({ connectionString }),
    }),
  });
}
