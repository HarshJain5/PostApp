import { Link } from 'react-router-dom'
import { imageUrl, timeAgo } from '../api'

function excerpt(text, length = 140) {
  if (!text) return 'No description was written for this story yet.'
  const clean = String(text).replace(/\s+/g, ' ').trim()
  return clean.length > length ? `${clean.slice(0, length).trimEnd()}…` : clean
}

export default function PostCard({ post, featured = false }) {
  const src = imageUrl(post.post)
  const initial = (post.name || '?').slice(0, 1).toUpperCase()

  return (
    <article className={featured ? 'card card-featured' : 'card'}>
      <Link to={`/post/${post._id}`} className="card-media" tabIndex={-1} aria-hidden="true">
        {src ? (
          <img src={src} alt="" loading="lazy" />
        ) : (
          <span className="card-placeholder">{initial}</span>
        )}
      </Link>
      <div className="card-body">
        <p className="card-meta">
          <span className="card-author">{post.author}</span>
          <span className="meta-dot" aria-hidden="true">
            ·
          </span>
          <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
        </p>
        <h3 className="card-title">
          <Link to={`/post/${post._id}`}>{post.name}</Link>
        </h3>
        <p className="card-excerpt">{excerpt(post.desc, featured ? 220 : 140)}</p>
        <Link to={`/post/${post._id}`} className="read-more">
          Read story
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M2.5 8h10.5M9.5 4.5 13 8l-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Link>
      </div>
    </article>
  )
}
