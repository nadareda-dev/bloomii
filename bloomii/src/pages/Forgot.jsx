import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { AuthShell } from '../components/AuthShell.jsx'
import { Icon } from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'

export default function Forgot() {
  useDocumentTitle('Reset password')
  const [sent, setSent] = useState(false)

  return (
    <AuthShell>
      <div className="auth-form">
        <p className="eyebrow">Password</p>
        <h1>Reset your password</h1>

        {sent ? (
          <div className="notice">
            <Icon name="check" size={18} />
            <p>
              If that email is on Bloomii, a reset link is on its way.
            </p>
          </div>
        ) : (
          <>
            <p className="muted">Type your email and we will send a link to set a new password.</p>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                setSent(true)
              }}
            >
              <label className="field">
                <span>Email</span>
                <input type="email" placeholder="you@example.com" required autoComplete="email" />
              </label>
              <Button type="submit" className="w-100">
                Send reset link
              </Button>
            </form>
          </>
        )}

        <p className="auth-switch">
          <Link to="/login" className="link-btn">
            Back to log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
