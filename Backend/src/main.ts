import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  // The SPA is served from a different origin in development.
  app.enableCors({ origin: true });

  // Lets DatabaseModule close the connection pool on SIGINT/SIGTERM.
  app.enableShutdownHooks();

  await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
