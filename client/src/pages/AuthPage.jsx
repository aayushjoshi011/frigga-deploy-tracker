import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

// One component serves both /login and /register.
export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const { user, login, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')

    // Check the inputs locally before calling the API.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Please enter a valid email address.')
      return
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }

    setBusy(true)
    try {
      if (isRegister) await register(form.name, form.email, form.password)
      else await login(form.email, form.password)
      // replace: true swaps the /login entry in history, so Back can't return to the login page
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-wrap">
      {/* noValidate: our own messages above handle validation, not the browser's */}
      <form className="card auth-card" onSubmit={submit} noValidate>
        <h1>{isRegister ? 'Create account' : 'Welcome back'}</h1>
        <p className="muted">Track services, deployments and incidents in one place.</p>
        {error && <div className="error">{error}</div>}
        {isRegister && (
          <label>Name
            <input name="name" value={form.name} onChange={update} required />
          </label>
        )}
        <label>Email
          <input name="email" type="email" value={form.email} onChange={update} required />
        </label>
        <label>Password
          <input name="password" type="password" minLength={8} value={form.password} onChange={update} required />
        </label>
        <button className="btn" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Register' : 'Log in'}
        </button>
        <p className="muted center">
          {isRegister
            ? <>Already have an account? <Link to="/login">Log in</Link></>
            : <>New here? <Link to="/register">Create an account</Link></>}
        </p>
      </form>
    </div>
  )
}
