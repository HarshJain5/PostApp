import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { fullDate, imageUrl, timeAgo } from '../api'

export default function PostDetail() {
  const { id } = useParams()
  const { authed, user } = useAuth()
  const navigate = useNavigate()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await authed(`/postapi/post/${id}`)
        if (!cancelled) setPost(data.data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [authed, id])

  const remove = async () => {
    setDeleting(true)
    setDeleteError(null)
    try {
      await authed(`/postapi/post/${id}`, { method: 'DELETE' })
      navigate('/')
    } catch (err) {
      setDeleteError(err.message)
      setDeleting(false)
      setConfirmingDelete(false)
    }
  }

  if (loading) {
    return (
      <div className="page fade-in">
        <div className="loading-row" role="status">
          <span className="spinner" aria-hidden="true" />
          Opening the story…
        </div>
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="page fade-in">
        <div className="empty">
          <h2>Story not found.</h2>
          <p>{error || 'It may have been deleted.'}</p>
          <Link to="/" className="btn btn-secondary">
            Back to the journal
          </Link>
        </div>
      </div>
    )
  }

  const src = imageUrl(post.post)
  // Sirf owner ko Edit/Delete dikhao; baki sab sirf view karein.
  // Purani posts (jinme createdBy nahi hai) ke liye author naam se match.
  const ownerId =
    post.createdBy && typeof post.createdBy === 'object' ? post.createdBy._id : post.createdBy
  const isOwner =
    !!user && (ownerId ? String(ownerId) === String(user._id) : post.author === user.username)
  const paragraphs = String(post.desc || '')
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <article className="page article fade-in">
      <Link to="/" className="back-link">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path
            d="M13.5 8H3M6.5 4.5 3 8l3.5 3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        All stories
      </Link>

      <h1 className="article-title">{post.name}</h1>
      <div className="byline">
        <span className="avatar avatar-large" aria-hidden="true">
          {String(post.author || '?').slice(0, 1).toUpperCase()}
        </span>
        <div>
          <p className="byline-author">Words &amp; photograph by {post.author}</p>
          <p className="byline-date">
            <time dateTime={post.createdAt}>{fullDate(post.createdAt)}</time>
            <span className="meta-dot" aria-hidden="true">
              ·
            </span>
            {timeAgo(post.createdAt)}
          </p>
        </div>
      </div>

      {src && (
        <figure className="article-hero">
          <img src={src} alt={`Photograph for ${post.name}`} />
        </figure>
      )}

      <div className="article-body">
        {paragraphs.length > 0 ? (
          paragraphs.map((p, i) => <p key={i}>{p}</p>)
        ) : (
          <p className="article-empty-note">No description was written for this story yet.</p>
        )}
      </div>

      {deleteError && (
        <div className="banner banner-error" role="alert">
          <strong>Couldn&apos;t delete.</strong> {deleteError}
        </div>
      )}

      {isOwner && (
      <div className="article-actions">
        <Link to={`/post/${post._id}/edit`} className="btn btn-secondary">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path
              d="M11.5 2.5 13.5 4.5 5.5 12.5 2 13.5 2.5 10z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          Edit story
        </Link>
        {confirmingDelete ? (
          <span className="delete-confirm">
            <span>Delete this story?</span>
            <button type="button" className="btn btn-danger" onClick={remove} disabled={deleting}>
              {deleting ? 'Deleting…' : 'Yes, delete'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setConfirmingDelete(false)}
              disabled={deleting}
            >
              Keep it
            </button>
          </span>
        ) : (
          <button type="button" className="btn btn-ghost-danger" onClick={() => setConfirmingDelete(true)}>
            <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
              <path
                d="M2.5 4h11M6.5 4V2.5h3V4M4 4l.7 9.5h6.6L12 4M6.5 7v4M9.5 7v4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Delete
          </button>
        )}
      </div>
      )}
    </article>
  )
}
