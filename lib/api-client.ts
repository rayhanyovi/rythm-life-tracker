export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type RequestOptions = {
  body?: unknown;
  method?: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
  signal?: AbortSignal;
};

/** Calls the app's own API and returns the JSON body, or throws its message. */
export async function api<T>(
  path: string,
  { body, method = "GET", signal }: RequestOptions = {},
): Promise<T> {
  const response = await fetch(`/api/${path}`, {
    method,
    signal,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.ok) {
    return response.status === 204 ? (undefined as T) : response.json();
  }

  if (response.status === 401) {
    window.location.assign("/sign-in");
  }

  const payload = await response.json().catch(() => null);

  throw new ApiRequestError(
    response.status,
    payload?.error ?? "Something went wrong. Please try again.",
  );
}

/** Builds a query string, leaving out empty values. */
export function toQueryString(
  params: Record<string, boolean | number | string | null | undefined>,
) {
  const entries = Object.entries(params).filter(([, value]) => value);
  const query = new URLSearchParams(
    entries.map(([key, value]) => [key, String(value)]),
  ).toString();

  return query ? `?${query}` : "";
}
