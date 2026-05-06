const BASE = "/api";

export function getToken() {
  return localStorage.getItem("admin_token") ?? "";
}

export async function api(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "x-admin-token": getToken(),
      ...(options?.headers ?? {}),
    },
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export const get = (path: string) => api(path);
export const post = (path: string, body: any) => api(path, { method: "POST", body: JSON.stringify(body) });
export const patch = (path: string, body: any) => api(path, { method: "PATCH", body: JSON.stringify(body) });
export const del = (path: string) => api(path, { method: "DELETE" });
