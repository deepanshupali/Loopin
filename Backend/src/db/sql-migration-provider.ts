import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { sql, type Kysely } from 'kysely';
import type { Migration, MigrationProvider } from 'kysely/migration';

const UP_SUFFIX = '.up.sql';
const DOWN_SUFFIX = '.down.sql';

/**
 * Reads hand-written SQL migrations from a directory, as paired files:
 *
 *   0001_create_widgets.up.sql
 *   0001_create_widgets.down.sql   (optional)
 *
 * Migrations run in filename order, so prefix them with a zero-padded
 * sequence. The name Kysely records in `kysely_migration` is the shared
 * portion before the suffix (`0001_create_widgets`) — renaming a file that has
 * already run will make Kysely treat it as a new, unapplied migration.
 *
 * A migration without a `.down.sql` is forward-only: `migrate:down` will fail
 * rather than silently skip it.
 */
export class SqlFileMigrationProvider implements MigrationProvider {
  constructor(private readonly migrationsDir: string) {}

  async getMigrations(): Promise<Record<string, Migration>> {
    const files = await readdir(this.migrationsDir);
    const upFiles = files.filter((file) => file.endsWith(UP_SUFFIX)).sort();

    const migrations: Record<string, Migration> = {};

    for (const upFile of upFiles) {
      const name = upFile.slice(0, -UP_SUFFIX.length);
      const downFile = `${name}${DOWN_SUFFIX}`;

      migrations[name] = {
        up: (db) => this.executeFile(db, upFile),
        down: files.includes(downFile)
          ? (db) => this.executeFile(db, downFile)
          : undefined,
      };
    }

    return migrations;
  }

  private async executeFile(db: Kysely<unknown>, file: string): Promise<void> {
    const statements = await readFile(join(this.migrationsDir, file), 'utf8');
    await sql.raw(statements).execute(db);
  }
}
