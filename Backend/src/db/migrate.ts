import { join } from 'node:path';
import { Migrator, type MigrationResultSet } from 'kysely/migration';
import { createDatabase } from './database';
import { SqlFileMigrationProvider } from './sql-migration-provider';

const MIGRATIONS_DIR = join(__dirname, '..', '..', 'migrations');

type Direction = 'up' | 'down';

function parseDirection(arg: string | undefined): Direction {
  if (arg === 'up' || arg === 'down') {
    return arg;
  }
  throw new Error(
    `Usage: migrate.ts <up|down> (received: ${arg ?? 'nothing'})`,
  );
}

function report(
  { error, results }: MigrationResultSet,
  direction: Direction,
): void {
  const succeeded = direction === 'up' ? 'applied' : 'reverted';

  for (const result of results ?? []) {
    const outcome =
      result.status === 'Success' ? succeeded : result.status.toLowerCase();
    console.log(`[migrate:${direction}] ${result.migrationName} — ${outcome}`);
  }

  if (results?.length === 0) {
    console.log(`[migrate:${direction}] nothing to do`);
  }

  if (error) {
    throw error instanceof Error
      ? error
      : new Error(`Migration failed: ${JSON.stringify(error)}`);
  }
}

async function main(): Promise<void> {
  const direction = parseDirection(process.argv[2]);

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      'DATABASE_URL is not set. Copy .env.example to .env first.',
    );
  }

  const db = createDatabase(connectionString);
  const migrator = new Migrator({
    db,
    provider: new SqlFileMigrationProvider(MIGRATIONS_DIR),
  });

  try {
    report(
      direction === 'up'
        ? await migrator.migrateToLatest()
        : await migrator.migrateDown(),
      direction,
    );
  } finally {
    await db.destroy();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
