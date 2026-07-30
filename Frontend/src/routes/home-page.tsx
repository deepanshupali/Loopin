import { HealthStatus } from '../features/health/health-status';

export function HomePage() {
  return (
    <main>
      <h1>Loopin</h1>
      <HealthStatus />
    </main>
  );
}
