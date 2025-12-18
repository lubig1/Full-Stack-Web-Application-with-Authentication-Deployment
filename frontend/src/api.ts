const API_BASE = (import.meta as any).env?.VITE_API_BASE || 'http://localhost:8000';

export type TokenResp = { access_token: string; token_type: string; role: string };
export type Item = { id: number; title: string; body?: string | null; owner_id: number };

export async function register(email: string, password: string) {
  const r = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function login(email: string, password: string): Promise<TokenResp> {
  const r = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function me(token: string) {
  const r = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function listItems(token: string): Promise<Item[]> {
  const r = await fetch(`${API_BASE}/items`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function createItem(token: string, title: string, body?: string) {
  const r = await fetch(`${API_BASE}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ title, body }),
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}

export async function deleteItem(token: string, id: number) {
  const r = await fetch(`${API_BASE}/items/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!r.ok) throw new Error(await r.text());
  return r.json();
}
