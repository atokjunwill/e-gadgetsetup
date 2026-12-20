import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Reviews({ productId }) {
  const { user } = useAuth()

  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      const { data, error } = await supabase
        .from('reviews')
        .select('id, name, rating, comment, created_at')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })

      if (!active) return
      if (!error) setList(data)
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [productId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (name.trim().length < 2 || comment.trim().length < 5) {
      setError('Please enter your name and a comment (at least 5 characters).')
      return
    }

    setBusy(true)
    const { data, error: err } = await supabase
      .from('reviews')
      .insert({
        product_id: productId,
        user_id: user.id,
        name: name.trim(),
        rating,
        comment: comment.trim(),
      })
      .select('id, name, rating, comment, created_at')
      .single()
    setBusy(false)

    if (err) {
      setError('Could not save your review. Please try again.')
      return
    }

    setList((prev) => [data, ...prev])
    setName('')
    setComment('')
    setRating(5)
    setError('')
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 outline-none focus:border-cyan'

  return (
    <section className="mt-12">
      <h2 className="mb-4 font-heading text-2xl font-bold">
        Customer <span className="text-cyan">Reviews</span> ({list.length})
      </h2>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Form */}
        {user ? (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="h-fit space-y-4 rounded-xl bg-white p-6 shadow-sm"
          >
            <h3 className="font-heading text-lg font-semibold">Write a review</h3>

            <div>
              <label htmlFor="review-name" className="text-sm font-medium">Your name</label>
              <input
                id="review-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <span className="text-sm font-medium">Rating</span>
              <div className="mt-1 flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  >
                    <Star
                      size={24}
                      className={n <= rating ? 'fill-cyan text-cyan' : 'text-muted'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="review-comment" className="text-sm font-medium">Comment</label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={inputClass}
              />
            </div>

            {error && <p className="text-xs text-red-500">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-cyan py-2 font-semibold text-navy hover:brightness-110 disabled:opacity-60"
            >
              {busy ? 'Saving...' : 'Submit review'}
            </button>
          </form>
        ) : (
          <div className="h-fit rounded-xl bg-white p-6 text-center shadow-sm">
            <p className="text-muted">Log in to write a review.</p>
            <Link
              to="/login"
              className="mt-4 inline-block rounded-full bg-cyan px-6 py-2 font-semibold text-navy hover:brightness-110"
            >
              Log in
            </Link>
          </div>
        )}

        {/* List */}
        <div className="space-y-3">
          {loading ? (
            <p className="rounded-xl bg-white p-6 text-center text-muted shadow-sm">
              Loading reviews...
            </p>
          ) : list.length === 0 ? (
            <p className="rounded-xl bg-white p-6 text-center text-muted shadow-sm">
              No reviews yet. Be the first!
            </p>
          ) : (
            list.map((r) => (
              <div key={r.id} className="rounded-xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-heading font-semibold">{r.name}</p>
                  <p className="text-xs text-muted">
                    {new Date(r.created_at).toLocaleDateString('en-PH')}
                  </p>
                </div>
                <div className="mt-1 flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={14}
                      className={n <= r.rating ? 'fill-cyan text-cyan' : 'text-muted'}
                    />
                  ))}
                </div>
                <p className="mt-2 text-sm text-muted">{r.comment}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  )
}