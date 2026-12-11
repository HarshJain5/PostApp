import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'

function todayLine() {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })
}

export default function Masthead() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = () => {
    logout('You signed out. See you soon.')
    navigate('/login')
  }

  return (
    <header className="masthead">
      <div className="masthead-inner">
        <div className="masthead-top">
          <span className="dateline">{todayLine()}</span>
          <span className="dateline-note">A journal of field notes &amp; photo stories</span>
        </div>

        <div className="masthead-row">
          <Link to="/" className="wordmark" aria-label="PostApp home">
            <span className="wordmark-name">PostApp</span>
            <span className="wordmark-sub">Post Journal · Vol. I</span>
          </Link>

          <nav className="masthead-nav" aria-label="Primary">
            {user ? (
              <>
                <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Journal
                </NavLink>
                <NavLink to="/new" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  New story
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/login" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Sign in
                </NavLink>
                <NavLink to="/register" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  Create account
                </NavLink>
              </>
            )}
          </nav>

          <div className="masthead-user">
            {user ? (
              <>
                <span className="user-chip" title={user.username}>
                  <span className="avatar" aria-hidden="true">
                    {user.username.slice(0, 1).toUpperCase()}
                  </span>
                  <span className="user-name">{user.username}</span>
                  {user.role === 'admin' && <span className="role-badge">admin</span>}
                </span>
                <button type="button" className="btn btn-ghost btn-small" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <Link to="/register" className="btn btn-primary btn-small">
                Get started
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
