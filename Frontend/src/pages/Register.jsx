import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import PasswordField from '../components/PasswordField.jsx'

export default function Register() {
  const { register, login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    if (username.trim().length < 2) {
      setError('Please pick a username of at least 2 characters.')
      return
    }
    if (password.length < 4) {
      setError('Please pick a password of at least 4 characters.')
      return
    }
    setBusy(true)
    try {
      await register(username.trim(), password)
      // Registration answers without a token, so sign straight in.
      await login(username.trim(), password)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="page auth-page fade-in">
      <div className="auth-split">
        <aside className="auth-panel">
          <p className="auth-panel-word">PostApp</p>
          <blockquote>
            “The journal keeps every story — yours could be next.”
          </blockquote>
          <p className="auth-panel-note">One account, and the whole journal opens up.</p>
        </aside>

        <div className="auth-form-wrap">
          <p className="overline">Join the journal</p>
          <h1 className="page-title">Create account.</h1>

          {error && (
            <div className="banner banner-error" role="alert">
              <strong>Couldn&apos;t register.</strong> {error}
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            <div className="field">
              <label htmlFor="register-username">Username</label>
              <input
                id="register-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. meera"
                autoComplete="username"
              />
            </div>
            <div className="field">
              <label htmlFor="register-password">Password</label>
              <PasswordField
                id="register-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 4 characters"
                autoComplete="new-password"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
