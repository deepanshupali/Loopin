import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'kysely';
import { DATABASE, type LoopinDatabase } from '../db/database';

export interface HealthStatus {
  status: 'ok';
  db: boolean;
}

@Injectable()
export class HealthService {
  constructor(@Inject(DATABASE) private readonly db: LoopinDatabase) {}

  async check(): Promise<HealthStatus> {
    return { status: 'ok', db: await this.isDatabaseReachable() };
  }

  private async isDatabaseReachable(): Promise<boolean> {
    try {
      await sql`select 1`.execute(this.db);
      return true;
    } catch {
      return false;
    }
  }
}
