/**
 * Safely posts JSON to an API endpoint and parses the JSON response.
 * Guards against HTML responses (e.g. during server restarts or proxy 502/503/504 errors)
 * by retrying once after a short delay instead of throwing raw JSON SyntaxErrors.
 */
export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const attempt = async (): Promise<{ res: Response; text: string }> => {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    return { res, text };
  };

  let { res, text } = await attempt();
  let trimmed = text.trimStart();

  // If proxy or dev server is momentarily restarting and returns HTML or 502/503/504, retry once
  if (
    trimmed.startsWith('<') ||
    res.status === 502 ||
    res.status === 504
  ) {
    await new Promise((resolve) => setTimeout(resolve, 1200));
    ({ res, text } = await attempt());
    trimmed = text.trimStart();
  }

  if (trimmed.startsWith('<')) {
    throw new Error(
      'The workshop server is momentarily unavailable or still starting up. Please wait a few seconds and click Retry.'
    );
  }

  let data: Record<string, unknown>;
  try {
    data = trimmed ? (JSON.parse(trimmed) as Record<string, unknown>) : {};
  } catch {
    throw new Error(
      res.ok
        ? 'Received an unexpected response format from the workshop server. Please click Retry.'
        : `Workshop server error (${res.status}). Please wait a moment and click Retry.`
    );
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : `Workshop request failed (${res.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}

export async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });
  const text = await res.text();
  const trimmed = text.trimStart();

  if (trimmed.startsWith('<')) {
    throw new Error(
      'The workshop server is momentarily restarting. Please wait a moment and retry.'
    );
  }

  let data: Record<string, unknown>;
  try {
    data = trimmed ? (JSON.parse(trimmed) as Record<string, unknown>) : {};
  } catch {
    throw new Error(`Unexpected response from workshop server (${res.status}).`);
  }

  if (!res.ok) {
    const errMsg =
      typeof data.error === 'string' && data.error.trim()
        ? data.error
        : `Workshop request failed (${res.status}).`;
    throw new Error(errMsg);
  }

  return data as T;
}

export function isSafeHttpUrl(rawUrl: unknown): rawUrl is string {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

