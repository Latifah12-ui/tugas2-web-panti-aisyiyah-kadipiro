const configuredBase = import.meta.env.VITE_API_URL?.trim();
const hostname = typeof window === "undefined" ? "" : window.location.hostname.toLowerCase();
const useVercelApiProxy = import.meta.env.PROD && (
  hostname.endsWith(".vercel.app")
  || hostname === "web.aisyiyah2kadipiro.my.id"
  || hostname === "aisyiyah2kadipiro.my.id"
);
const defaultBase = import.meta.env.PROD
  ? "https://panti-aisyiyah-api.vercel.app/api"
  : "/api";
const selectedBase = useVercelApiProxy ? "/api" : (configuredBase || defaultBase);
const baseWithoutTrailingSlash = selectedBase.replace(/\/+$/, "");
const BASE = baseWithoutTrailingSlash.endsWith("/api")
  ? baseWithoutTrailingSlash
  : `${baseWithoutTrailingSlash}/api`;

export class ApiError extends Error {
  constructor(status, data) { super(`HTTP ${status}`); this.status = status; this.data = data; }
}

// Token disimpan di sessionStorage (lihat README: risiko XSS & kedaluwarsa).
export const tokens = {
  get access() { return sessionStorage.getItem("access"); },
  get refresh() { return sessionStorage.getItem("refresh"); },
  set(a, r) { sessionStorage.setItem("access", a); if (r) sessionStorage.setItem("refresh", r); },
  clear() { sessionStorage.removeItem("access"); sessionStorage.removeItem("refresh"); },
};

async function raw(path, { method = "GET", body, auth = false } = {}) {
  const headers = {};
  let payload = body;
  if (body && !(body instanceof FormData)) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  if (auth && tokens.access) headers.Authorization = `Bearer ${tokens.access}`;
  let res;
  try { res = await fetch(`${BASE}${path}`, { method, headers, body: payload }); }
  catch { throw new ApiError(0, null); }
  return res;
}

export async function api(path, opts = {}) {
  let res = await raw(path, opts);
  if (res.status === 401 && opts.auth && tokens.refresh) {
    const r = await raw("/auth/token/refresh/", { method: "POST", body: { refresh: tokens.refresh } });
    if (r.ok) { tokens.set((await r.json()).access); res = await raw(path, opts); }
    else tokens.clear();
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}
