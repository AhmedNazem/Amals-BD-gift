export async function request<T>(path: string, method = 'GET', body?: unknown, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`/api/v1/admin/${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal,
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: 'The request could not be completed.' }));
    throw new AdminRequestError(
      Array.isArray(data.message) ? data.message.join(', ') : data.message || 'Please try again.',
      response.status,
    );
  }
  return response.json();
}
export class AdminRequestError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
