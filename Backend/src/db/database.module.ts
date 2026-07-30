import {
  Global,
  Inject,
  Module,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DATABASE, createDatabase, type LoopinDatabase } from './database';

/**
 * Global so feature modules can inject {@link DATABASE} without importing this
 * module every time. The connection pool is owned here and closed on shutdown.
 */
@Global()
@Module({
  providers: [
    {
      provide: DATABASE,
      inject: [ConfigService],
      useFactory: (config: ConfigService): LoopinDatabase =>
        createDatabase(config.getOrThrow<string>('DATABASE_URL')),
    },
  ],
  exports: [DATABASE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DATABASE) private readonly db: LoopinDatabase) {}

  async onApplicationShutdown(): Promise<void> {
    await this.db.destroy();
  }
}
