export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch('/api' + path, options).catch(() => {
    throw new ApiError('Could not reach the site. Check your connection and try again.', 0);
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(body?.error ?? 'The request could not be completed. Try again later.', response.status);
  }
  return response.json();
}

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

export function post(body: object = {}): RequestInit {
  return { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
}
