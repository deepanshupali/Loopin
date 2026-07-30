import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';

export interface HealthStatus {
  status: 'ok';
  db: boolean;
}

export function useHealth() {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => apiFetch<HealthStatus>('/health'),
  });
}
