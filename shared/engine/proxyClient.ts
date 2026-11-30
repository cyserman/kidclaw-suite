export type ProxyRequest = {
  path: '/api/quiz' | '/api/chat' | '/api/game-ideas' | '/api/generate-game';
  body?: unknown;
};

export function getProxyBaseUrl(): string {
  const meta = import.meta as ImportMeta & {
    env?: Record<string, string | undefined>;
  };
  return meta.env?.VITE_KIDCLAW_PROXY_URL?.replace(/\/$/, '') || '';
}

export async function proxyRequest<T>({ path, body }: ProxyRequest): Promise<T> {
  const response = await fetch(`${getProxyBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) throw new Error(`Proxy request failed: ${response.status}`);
  return response.json() as Promise<T>;
}
