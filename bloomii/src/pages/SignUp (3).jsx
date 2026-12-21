import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../store/StoreContext.jsx'
import { AuthShell } from '../components/AuthShell.jsx'
import { Button } from '../components/ui.jsx'

export default function SignUp() {
  useDocumentTitle('Create account')
  const { signIn } = useStore()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submit = (event) => {
    event.preventDefault()
    signIn(name || 'Nada', email)
    navigate('/', { replace: true })
  }

  return (
    <AuthShell>
      <div className="auth-form">
        <p className="eyebrow">New account</p>
        <h1>Create your account</h1>
        <p className="muted">Save boxes you like and follow your orders.</p>

        <form onSubmit={submit}>
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" />
          </label>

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
            />
          </label>

          <Button type="submit" className="w-100">
            Create account
          </Button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <Link to="/login" className="link-btn">
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
