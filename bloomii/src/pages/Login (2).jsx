import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { AuthShell } from '../components/AuthShell.jsx'
import { Button } from '../components/ui.jsx'

export default function Login() {
  useDocumentTitle('Log in')
  const { signIn } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const local = (email.split('@')[0] || 'Nada').replace(/[._-]+/g, ' ').trim()
    const name = local ? local.charAt(0).toUpperCase() + local.slice(1) : 'Nada'
    signIn(name, email)
    navigate(location.state?.from || '/', { replace: true })
  }

  return (
    <AuthShell>
      <div className="auth-form">
        <p className="eyebrow">Welcome back</p>
        <h1>Log in to Bloomii</h1>
        <p className="muted">Your saved boxes and orders are waiting.</p>

        <form onSubmit={submit}>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </label>

          <div className="auth-row">
            <Link to="/forgot" className="link-btn">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" className="w-100">
            Log in
          </Button>
        </form>

        <p className="auth-switch">
          New here?{' '}
          <Link to="/signup" className="link-btn">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
