import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import PasswordField from '../components/PasswordField.jsx'

export default function Login() {
  const { login, notice, setNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (!username.trim() || !password) {
      setError('Please enter both your username and password.')
      return
    }
    setBusy(true)
    try {
      await login(username.trim(), password)
      navigate(location.state?.from || '/', { replace: true })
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
            “Every photograph deserves the story of the moment it froze.”
          </blockquote>
          <p className="auth-panel-note">Sign in to read the journal and add your own entries.</p>
        </aside>

        <div className="auth-form-wrap">
          <p className="overline">Welcome back</p>
          <h1 className="page-title">Sign in.</h1>

          {notice && (
            <div className="banner banner-info" role="status">
              {notice}
            </div>
          )}
          {error && (
            <div className="banner banner-error" role="alert">
              <strong>Couldn&apos;t sign in.</strong> {error}
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            <div className="field">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. meera"
                autoComplete="username"
              />
            </div>
            <div className="field">
              <label htmlFor="login-password">Password</label>
              <PasswordField
                id="login-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="auth-switch">
            New to the journal? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
