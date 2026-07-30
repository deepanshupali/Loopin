const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

/**
 * Thin wrapper over fetch so every call shares one base URL and one error
 * shape. Grows into auth headers and error normalisation later.
 */
export async function apiFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`);

  if (!response.ok) {
    throw new Error(`${path} failed: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}
