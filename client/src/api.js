/** An API failure. `fields` maps form field names to messages. */
export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const MESSAGES = {
  401: 'You need to sign in.',
  404: 'Nothing was found.',
  429: 'Too many tries. Wait a minute and try again.',
};

export async function api(path, { method = 'GET', body, signal } = {}) {
  let res;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      signal,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  }

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // Not JSON, for example an error page from a proxy.
  }
  if (res.ok) return data;

  // ASP.NET Core returns { errors: { CustomerName: ["message"] } }.
  const fields = Object.fromEntries(
    Object.entries(data?.errors ?? {}).map(([key, list]) => [key[0].toLowerCase() + key.slice(1), list[0]]),
  );
  const message = Object.keys(fields).length
    ? 'Check the highlighted details and try again.'
    : MESSAGES[res.status] ?? 'Something went wrong on our side. Try again.';
  throw new ApiError(message, res.status, fields);
}
