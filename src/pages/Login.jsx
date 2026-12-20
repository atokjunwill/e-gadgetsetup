import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import usePageTitle from '../hooks/usePageTitle'

export default function Login() {
  usePageTitle('Account')
  const { user, authLoading, signIn, signUp, signOut } = useAuth()
  const { clearLocalData } = useStore()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setBusy(true)
    const { data, error: err } =
      mode === 'login'
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password)
    setBusy(false)

    if (err) {
      setError(err.message)
      return
    }

    // With "Confirm email" on, sign-up gives no session until the link is clicked
    if (mode === 'signup' && !data.session) {
      setMessage('Account created! Check your email to confirm it, then log in.')
      return
    }

    navigate('/')
  }

  const handleLogout = async () => {
    await signOut()
    clearLocalData() // so the next person on this device starts clean
  }

  if (authLoading) {
    return <p className="text-muted">Loading...</p>
  }

  if (user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="font-heading text-2xl font-bold">
          My <span className="text-cyan">Account</span>
        </h1>
        <p className="mt-3 text-muted">Logged in as</p>
        <p className="font-semibold">{user.email}</p>

        <div className="mt-6 flex flex-col gap-3">
          <Link
            to="/orders"
            className="rounded-lg bg-cyan py-3 font-semibold text-navy hover:brightness-110"
          >
            My orders
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-navy/20 py-3 font-semibold hover:bg-cool"
          >
            Log out
          </button>
        </div>
      </div>
    )
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 outline-none focus:border-cyan'

  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="font-heading text-2xl font-bold">
        {mode === 'login' ? 'Log in' : 'Create account'}
      </h1>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        <div>
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input
            id="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}
        {message && <p className="text-sm text-green-600">{message}</p>}

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-cyan py-3 font-semibold text-navy hover:brightness-110 disabled:opacity-60"
        >
          {busy ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
        <button
          type="button"
          onClick={() => {
            setMode(mode === 'login' ? 'signup' : 'login')
            setError('')
            setMessage('')
          }}
          className="font-semibold text-navy underline"
        >
          {mode === 'login' ? 'Sign up' : 'Log in'}
        </button>
      </p>
    </div>
  )
}