import { createFileRoute, useNavigate, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { login, signup, requestPasswordRecovery } from '@netlify/identity'
import { useIdentity } from '../lib/identity-context'

export const Route = createFileRoute('/login')({
  component: LoginPage,
})

type Tab = 'login' | 'signup' | 'forgot'

function LoginPage() {
  const { user, ready } = useIdentity()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null)

  if (ready && user) {
    navigate({ to: '/dashboard' })
    return null
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    try {
      await login(email, password)
      navigate({ to: '/dashboard' })
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Login failed. Check your credentials.'
      setMessage({ type: 'error', text: errMsg })
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    try {
      await signup(email, password, { full_name: name })
      setMessage({
        type: 'success',
        text: `Confirmation email sent to ${email}. Please click the link to activate your account.`,
      })
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Signup failed. Please try again.'
      setMessage({ type: 'error', text: errMsg })
    } finally {
      setLoading(false)
    }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    try {
      await requestPasswordRecovery(email)
      setMessage({ type: 'success', text: `Password reset email sent to ${email}.` })
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to send reset email.'
      setMessage({ type: 'error', text: errMsg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 bg-grid"
      style={{ background: 'var(--bg-primary)' }}
    >
      {/* Decorative glow */}
      <div
        style={{
          position: 'fixed',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 400,
          height: 400,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 460 }}>
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>🪡</div>
            <div className="text-shimmer" style={{ fontSize: '1.8rem', fontWeight: 900 }}>
              StitchPro
            </div>
          </Link>
          <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.9rem' }}>
            Client Portal – Professional Embroidery Services
          </p>
        </div>

        <div className="card-dark rounded-2xl p-8" style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
          {/* Tabs */}
          <div className="flex mb-6" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            {(['login', 'signup'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setMessage(null) }}
                style={{
                  flex: 1,
                  padding: '0.6rem',
                  background: 'none',
                  border: 'none',
                  borderBottom: tab === t ? '2px solid var(--neon-blue)' : '2px solid transparent',
                  color: tab === t ? 'var(--neon-blue)' : 'var(--text-muted)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  transition: 'all 0.2s',
                  fontSize: '0.95rem',
                }}
              >
                {t === 'login' ? 'Log In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {/* Message */}
          {message && (
            <div
              className="rounded-lg p-3 mb-4 text-sm"
              style={{
                background: message.type === 'error' ? 'rgba(255,80,80,0.12)' : 'rgba(0,255,100,0.1)',
                border: `1px solid ${message.type === 'error' ? 'rgba(255,80,80,0.3)' : 'rgba(0,255,100,0.3)'}`,
                color: message.type === 'error' ? '#ff8080' : '#00e060',
              }}
            >
              {message.text}
            </div>
          )}

          {/* Login Form */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-dark"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Password
                </label>
                <input
                  type="password"
                  className="input-dark"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn-neon"
                style={{ justifyContent: 'center', marginTop: 4 }}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : null}
                {loading ? 'Signing in…' : 'Log In'}
              </button>
              <button
                type="button"
                onClick={() => { setTab('forgot'); setMessage(null) }}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', textAlign: 'center' }}
              >
                Forgot password?
              </button>
            </form>
          )}

          {/* Signup Form */}
          {tab === 'signup' && (
            <form onSubmit={handleSignup} className="flex flex-col gap-4">
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Full Name
                </label>
                <input
                  type="text"
                  className="input-dark"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-dark"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Password
                </label>
                <input
                  type="password"
                  className="input-dark"
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn-gold"
                style={{ justifyContent: 'center', marginTop: 4 }}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : null}
                {loading ? 'Creating Account…' : 'Create Account'}
              </button>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                By signing up you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          )}

          {/* Forgot Password */}
          {tab === 'forgot' && (
            <form onSubmit={handleForgot} className="flex flex-col gap-4">
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: 4 }}>
                Enter your email and we'll send you a password reset link.
              </p>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Email Address
                </label>
                <input
                  type="email"
                  className="input-dark"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button
                type="submit"
                className="btn-outline"
                style={{ justifyContent: 'center' }}
                disabled={loading}
              >
                {loading ? <span className="spinner" /> : 'Send Reset Link'}
              </button>
              <button
                type="button"
                onClick={() => { setTab('login'); setMessage(null) }}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', textAlign: 'center' }}
              >
                ← Back to Login
              </button>
            </form>
          )}
        </div>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Need help?{' '}
          <a href="mailto:support@stitchpro.com" style={{ color: 'var(--neon-blue)', textDecoration: 'none' }}>
            Contact Support
          </a>
        </p>
      </div>
    </div>
  )
}
