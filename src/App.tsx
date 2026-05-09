import { useEffect, useMemo, useState } from 'react'
import './App.css'

type User = {
  id: number
  name: string
  email: string
  createdAt: string
  updatedAt: string
}

type UsersResponse = {
  count: number
  users: User[]
}

const API_BASE_URL = '/api'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString()
}

function App() {
  const [users, setUsers] = useState<User[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadUsers() {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const payload = (await response.json()) as UsersResponse
        setUsers(payload.users)
        setCount(payload.count)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setError(err instanceof Error ? err.message : 'Failed to load users')
      } finally {
        setLoading(false)
      }
    }

    void loadUsers()
    return () => controller.abort()
  }, [])

  const headline = useMemo(() => {
    if (loading) return 'Loading users...'
    if (error) return 'Could not load users'
    return `${count} Users Loaded`
  }, [count, error, loading])

  return (
    <main className="page-shell">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <section className="hero">
        <p className="eyebrow">Connected Frontend</p>
        <h1>{headline}</h1>
        <p className="subline">Source: <code>{API_BASE_URL}/users</code></p>
      </section>

      {error ? <p className="error">{error}</p> : null}

      <section className="grid" aria-live="polite">
        {users.map((user) => (
          <article key={user.id} className="card">
            <header className="card-head">
              <span className="chip">#{user.id}</span>
              <h2>{user.name}</h2>
            </header>
            <p className="email">{user.email}</p>
            <dl className="meta">
              <div>
                <dt>Created</dt>
                <dd>{formatDate(user.createdAt)}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{formatDate(user.updatedAt)}</dd>
              </div>
            </dl>
          </article>
        ))}
      </section>
    </main>
  )
}

export default App
