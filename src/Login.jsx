import { useState } from 'react'
import { supabase } from './supabase.js'

// Supabase checks the email and password. Nothing is stored in this code.
export default function Login({ onDone }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function logIn(event) {
    event.preventDefault()
    if (!supabase) {
      setError('Login is not available because Supabase is not connected.')
      return
    }

    setBusy(true)
    setError('')
    const { error: problem } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)

    if (!problem) onDone()
    else if (problem.code === 'invalid_credentials') setError('That email or password is not correct.')
    else if (problem.code === 'email_not_confirmed') setError('This email address has not been confirmed yet.')
    else setError('Could not log in. Please try again in a moment.')
  }

  return (
    <main className="login">
      <h1>Log in</h1>
      <form onSubmit={logIn}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <p className="error" role="alert">{error}</p>
        <button type="submit" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      </form>
      <p><a href="#home">Back to Sahaay</a></p>
    </main>
  )
}
