export const API_BASE: string =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const API_ORIGIN: string = API_BASE.replace(/\/api\/?$/, "");

interface ApiOptions extends RequestInit {
  token?: string | null;
}

export async function apiFetch<T = unknown>(
  path: string,
  { token, headers, ...rest }: ApiOptions = {},
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || data.error || `Request failed (${res.status})`);
  }

  return data;
}

export function documentFileUrl(documentId: string, token?: string | null) {
  const base = `${API_BASE}/content/documents/${documentId}/file`;
  return token ? `${base}?token=${encodeURIComponent(token)}#toolbar=0` : base;
}
