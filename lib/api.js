"use client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

let cachedToken = null;
let cachedAt = 0;

export function clearTokenCache() {
  cachedToken = null;
  cachedAt = 0;
}

/**
 * Ask Better Auth for a short-lived JWT and send it to the Express API.
 * The Express backend verifies it against /api/auth/jwks and then loads
 * the user (role + blocked status) fresh from MongoDB.
 */
export async function getApiToken() {
  if (cachedToken && Date.now() - cachedAt < 10 * 60 * 1000) return cachedToken;
  try {
    const res = await fetch("/api/auth/token", { credentials: "include" });
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.token) {
      cachedToken = data.token;
      cachedAt = Date.now();
      return cachedToken;
    }
  } catch (_) {
    /* not logged in */
  }
  return null;
}

export async function apiFetch(path, { method = "GET", body, auth = true } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) {
    const token = await getApiToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (_) {
    throw new Error("Cannot reach the PixelMart server. Please check that the backend is running.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  return data;
}
