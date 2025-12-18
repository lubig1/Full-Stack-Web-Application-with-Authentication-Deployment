import React, { useMemo, useState } from 'react'
import { createItem, deleteItem, listItems, login, register } from './api'

export default function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [token, setToken] = useState<string | null>(null)
  const [role, setRole] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  const [items, setItems] = useState<any[]>([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  async function onRegister() {
    setErr(null)
    try {
      await register(email, password)
      const t = await login(email, password)
      setToken(t.access_token); setRole(t.role)
      const its = await listItems(t.access_token)
      setItems(its)
    } catch (e: any) {
      setErr(e?.message || String(e))
    }
  }

  async function onLogin() {
    setErr(null)
    try {
      const t = await login(email, password)
      setToken(t.access_token); setRole(t.role)
      const its = await listItems(t.access_token)
      setItems(its)
    } catch (e: any) {
      setErr(e?.message || String(e))
    }
  }

  async function onAddItem() {
    if (!token) return
    setErr(null)
    try {
      const it = await createItem(token, title, body)
      setItems([it, ...items])
      setTitle(''); setBody('')
    } catch (e: any) {
      setErr(e?.message || String(e))
    }
  }

  async function onDelete(id: number) {
    if (!token) return
    setErr(null)
    try {
      await deleteItem(token, id)
      setItems(items.filter(x => x.id !== id))
    } catch (e: any) {
      setErr(e?.message || String(e))
    }
  }

  return (
    <div style={{ maxWidth: 900, margin: '40px auto', fontFamily: 'system-ui, sans-serif' }}>
      <h1>Full-Stack Auth App</h1>
      <p style={{ color: '#555' }}>FastAPI + JWT + React + Docker. First registered user becomes <b>admin</b> (demo).</p>

      {!token ? (
        <div style={{ display: 'grid', gap: 8, maxWidth: 420 }}>
          <input placeholder="email" value={email} onChange={e => setEmail(e.target.value)} />
          <input placeholder="password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onRegister}>Register</button>
            <button onClick={onLogin}>Login</button>
          </div>
          {err && <pre style={{ whiteSpace: 'pre-wrap', color: 'crimson' }}>{err}</pre>}
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span><b>Logged in</b> as {email || 'user'} | role: <b>{role}</b></span>
            <button onClick={() => { setToken(null); setRole(null); setItems([]); }}>Logout</button>
          </div>

          <hr style={{ margin: '18px 0' }} />

          <h2>Create Item</h2>
          <div style={{ display: 'grid', gap: 8, maxWidth: 600 }}>
            <input placeholder="title" value={title} onChange={e => setTitle(e.target.value)} />
            <textarea placeholder="body (optional)" value={body} onChange={e => setBody(e.target.value)} rows={3} />
            <button onClick={onAddItem}>Add</button>
          </div>

          <h2 style={{ marginTop: 24 }}>My Items</h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {items.map(it => (
              <div key={it.id} style={{ border: '1px solid #ddd', borderRadius: 10, padding: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700 }}>{it.title}</div>
                    {it.body && <div style={{ color: '#444', marginTop: 6 }}>{it.body}</div>}
                  </div>
                  <button onClick={() => onDelete(it.id)}>Delete</button>
                </div>
              </div>
            ))}
            {items.length === 0 && <div style={{ color: '#777' }}>No items yet.</div>}
          </div>

          {err && <pre style={{ whiteSpace: 'pre-wrap', color: 'crimson' }}>{err}</pre>}
        </div>
      )}
    </div>
  )
}
