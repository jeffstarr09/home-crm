import React, { useState } from 'react'

export default function PasswordGate({ onAuth }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      const ok = onAuth(password)
      if (!ok) {
        setError('Incorrect password. Try again.')
        setPassword('')
      }
      setLoading(false)
    }, 300)
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="auth-icon">🏠</div>
        <h1 className="auth-title">Home CRM</h1>
        <p className="auth-subtitle">Family dashboard for managing your brownstone projects and contractors.</p>
        <form onSubmit={handleSubmit}>
          {error && <p className="auth-error">{error}</p>}
          <div className="form-group mb-16">
            <label htmlFor="password">Household Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError('') }}
              placeholder="Enter password"
              autoFocus
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn btn-primary w-full" disabled={loading || !password}>
            {loading ? 'Verifying…' : 'Enter Dashboard →'}
          </button>
        </form>
        <p className="text-xs text-muted mt-12" style={{ textAlign: 'center' }}>
          Shared access for Jeff & Alexandra
        </p>
      </div>
    </div>
  )
}
