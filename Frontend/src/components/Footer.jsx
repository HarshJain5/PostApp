import { Link } from 'react-router-dom'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <p className="footer-wordmark">PostApp</p>
          <p className="footer-tag">Field notes &amp; photo stories, kept in one journal.</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <Link to="/">Journal</Link>
          <Link to="/new">New story</Link>
          <Link to="/login">Sign in</Link>
        </nav>
        <p className="footer-fine">© {year} PostApp · Served by the PostApp API</p>
      </div>
    </footer>
  )
}
