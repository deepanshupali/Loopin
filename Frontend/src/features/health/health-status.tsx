import { useHealth } from './use-health';

/**
 * Proves the frontend can reach the API and the API can reach Postgres.
 * Replace with real content once the first feature lands.
 */
export function HealthStatus() {
  const { data, isPending, error } = useHealth();

  if (isPending) {
    return <p>Checking API…</p>;
  }

  if (error) {
    return <p role="alert">API unreachable: {error.message}</p>;
  }

  return <pre>{JSON.stringify(data, null, 2)}</pre>;
}
