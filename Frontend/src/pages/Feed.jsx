import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { ApiError } from '../api'
import PostCard from '../components/PostCard.jsx'

function matches(post, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return [post.name, post.desc, post.author].some((field) =>
    String(field || '').toLowerCase().includes(q)
  )
}

export default function Feed() {
  const { authed } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await authed('/postapi/post')
        if (!cancelled) setPosts(Array.isArray(data.data) ? data.data : [])
      } catch (err) {
        if (cancelled) return
        // The API answers 404 when the collection is empty — that's an
        // empty journal, not a failure.
        if (err instanceof ApiError && err.status === 404) {
          setPosts([])
        } else {
          setError(err.message)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [authed])

  const visible = useMemo(() => {
    const filtered = posts.filter((post) => matches(post, query))
    const sorted = [...filtered]
    if (sort === 'oldest') {
      sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    } else if (sort === 'az') {
      sorted.sort((a, b) => String(a.name).localeCompare(String(b.name)))
    } else {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
    return sorted
  }, [posts, query, sort])

  const authors = useMemo(() => new Set(posts.map((p) => p.author)).size, [posts])
  const [featured, ...rest] = visible

  return (
    <div className="page fade-in">
      <section className="journal-head">
        <div className="journal-head-text">
          <p className="overline">The journal</p>
          <h1 className="journal-title">
            Stories from <em>the field.</em>
          </h1>
          <p className="journal-standfirst">
            Every entry pairs a photograph with the note behind it. Browse the latest
            stories, or add one of your own.
          </p>
        </div>
        <dl className="journal-stats">
          <div>
            <dt>Stories</dt>
            <dd>{posts.length}</dd>
          </div>
          <div>
            <dt>Authors</dt>
            <dd>{authors}</dd>
          </div>
        </dl>
      </section>

      <section className="toolbar" aria-label="Search and sort stories">
        <label className="search">
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            placeholder="Search by title, author, or words…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search stories"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
        </label>
        <label className="sort">
          <span>Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort stories">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="az">Title A–Z</option>
          </select>
        </label>
        <Link to="/new" className="btn btn-primary">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          New story
        </Link>
      </section>

      {loading && (
        <div className="loading-row" role="status">
          <span className="spinner" aria-hidden="true" />
          Opening the journal…
        </div>
      )}

      {!loading && error && (
        <div className="banner banner-error" role="alert">
          <strong>Couldn&apos;t load stories.</strong> {error}
        </div>
      )}

      {!loading && !error && visible.length === 0 && (
        <div className="empty">
          {posts.length === 0 ? (
            <>
              <h2>The journal is blank.</h2>
              <p>Be the first to pin a photograph and its story to these pages.</p>
              <Link to="/new" className="btn btn-primary">
                Write the first story
              </Link>
            </>
          ) : (
            <>
              <h2>Nothing matches “{query.trim()}”.</h2>
              <p>Try a different word, or clear the search to see everything.</p>
              <button type="button" className="btn btn-secondary" onClick={() => setQuery('')}>
                Clear search
              </button>
            </>
          )}
        </div>
      )}

      {!loading && !error && featured && (
        <>
          <PostCard post={featured} featured />
          {rest.length > 0 && (
            <div className="card-grid">
              {rest.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
