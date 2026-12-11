import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { imageUrl } from '../api'

const MAX_BYTES = 5 * 1024 * 1024

export default function PostForm({ mode }) {
  const isEdit = mode === 'edit'
  const { id } = useParams()
  const { authed, user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [author, setAuthor] = useState('')
  const [desc, setDesc] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [currentImage, setCurrentImage] = useState(null)
  const [owner, setOwner] = useState(null)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [fieldError, setFieldError] = useState(null)

  // Prefill the signed-in username as author on new stories.
  useEffect(() => {
    if (!isEdit && user && !author) setAuthor(user.username)
  }, [isEdit, user, author])

  useEffect(() => {
    if (!isEdit) return
    let cancelled = false
    async function load() {
      setLoading(true)
      setError(null)
      try {
        const data = await authed(`/postapi/post/${id}`)
        if (cancelled) return
        setName(data.data.name || '')
        setAuthor(data.data.author || '')
        setDesc(data.data.desc || '')
        setCurrentImage(imageUrl(data.data.post))
        setOwner({ createdBy: data.data.createdBy, author: data.data.author })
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
  }, [authed, id, isEdit])

  // Local preview for a newly picked photo.
  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const pickFile = (e) => {
    setFieldError(null)
    const chosen = e.target.files && e.target.files[0]
    if (!chosen) {
      setFile(null)
      return
    }
    if (!chosen.type.startsWith('image/')) {
      setFieldError('Please choose an image file (JPG, PNG, or similar).')
      e.target.value = ''
      return
    }
    if (chosen.size > MAX_BYTES) {
      setFieldError('That image is larger than 5 MB. Please pick a smaller one.')
      e.target.value = ''
      return
    }
    setFile(chosen)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError(null)
    setFieldError(null)
    if (name.trim().length < 2) {
      setFieldError('Give the story a title of at least 2 characters.')
      return
    }
    if (!author.trim()) {
      setFieldError('Please name the author.')
      return
    }
    if (!desc.trim()) {
      setFieldError('Please write a few words of description.')
      return
    }
    if (!isEdit && !file) {
      setFieldError('Please attach a photograph for the story.')
      return
    }

    const form = new FormData()
    form.append('name', name.trim())
    form.append('author', author.trim())
    form.append('desc', desc.trim())
    if (file) form.append('post', file)

    setSaving(true)
    try {
      if (isEdit) {
        await authed(`/postapi/post/${id}`, { method: 'PUT', form })
        navigate(`/post/${id}`)
      } else {
        // The create endpoint answers without the new id, so return to the journal.
        await authed('/postapi/createPost', { method: 'POST', form })
        navigate('/')
      }
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="page fade-in">
        <div className="loading-row" role="status">
          <span className="spinner" aria-hidden="true" />
          Loading the story…
        </div>
      </div>
    )
  }

  if (isEdit && error && !name) {
    return (
      <div className="page fade-in">
        <div className="empty">
          <h2>Couldn&apos;t open that story.</h2>
          <p>{error}</p>
          <Link to="/" className="btn btn-secondary">
            Back to the journal
          </Link>
        </div>
      </div>
    )
  }

  // Edit mode me owner check: dusre ki post ka URL kholne par form mat dikhao.
  const ownerId =
    owner?.createdBy && typeof owner.createdBy === 'object' ? owner.createdBy._id : owner?.createdBy
  const isOwner =
    !!user && !!owner && (ownerId ? String(ownerId) === String(user._id) : owner.author === user.username)

  if (isEdit && !loading && owner && !isOwner) {
    return (
      <div className="page fade-in">
        <div className="empty">
          <h2>You can only edit your own stories.</h2>
          <p>This story belongs to someone else.</p>
          <Link to={`/post/${id}`} className="btn btn-secondary">
            Back to the story
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page form-page fade-in">
      <p className="overline">{isEdit ? 'Edit story' : 'New story'}</p>
      <h1 className="page-title">{isEdit ? 'Revise the entry.' : 'Pin a new entry.'}</h1>
      <p className="page-lede">
        {isEdit
          ? 'Change the words, swap the photograph, or both. Saving updates the entry in place.'
          : 'One photograph, one title, and the note behind it — that is all a story needs.'}
      </p>

      {error && (
        <div className="banner banner-error" role="alert">
          <strong>Couldn&apos;t save.</strong> {error}
        </div>
      )}
      {fieldError && (
        <div className="banner banner-warn" role="alert">
          {fieldError}
        </div>
      )}

      <form className="story-form" onSubmit={submit}>
        <div className="field">
          <label htmlFor="story-title">Title</label>
          <input
            id="story-title"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Morning over the backwaters"
            maxLength={120}
            autoComplete="off"
          />
        </div>

        <div className="field">
          <label htmlFor="story-author">Author</label>
          <input
            id="story-author"
            type="text"
            value={author}
            readOnly
            placeholder="Your name"
            maxLength={60}
            autoComplete="name"
          />
          <p className="hint">Author is your account name and can&apos;t be changed.</p>
        </div>

        <div className="field">
          <label htmlFor="story-desc">Story</label>
          <textarea
            id="story-desc"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="What happened just before — or after — the photograph was taken?"
            rows={7}
          />
          <p className="hint">Blank lines start new paragraphs on the story page.</p>
        </div>

        <div className="field">
          <label htmlFor="story-photo">Photograph {isEdit && <span className="optional">(optional — keep the current one or swap it)</span>}</label>
          <div className="photo-picker">
            <div className="photo-preview">
              {preview ? (
                <img src={preview} alt="Preview of the chosen photograph" />
              ) : currentImage ? (
                <img src={currentImage} alt="Current story photograph" />
              ) : (
                <span className="photo-empty">
                  <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
                    <rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
                    <circle cx="9" cy="10" r="1.6" fill="currentColor" />
                    <path d="m5 17 5-4 3.5 3 3-2.5 3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                  </svg>
                  No photograph yet
                </span>
              )}
            </div>
            <div className="photo-actions">
              <input id="story-photo" type="file" accept="image/*" onChange={pickFile} className="file-input" />
              <label htmlFor="story-photo" className="btn btn-secondary">
                {preview || currentImage ? 'Choose a different photo' : 'Choose a photo'}
              </label>
              {file && <p className="hint">{file.name}</p>}
              {!file && <p className="hint">JPG or PNG, up to 5 MB.</p>}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Publish story'}
          </button>
          <Link to={isEdit ? `/post/${id}` : '/'} className="btn btn-ghost">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
