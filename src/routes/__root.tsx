import { HeadContent, Outlet, Scripts, createRootRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import '../styles.css'
import { IdentityProvider, useIdentity } from '../lib/identity-context'
import { CallbackHandler } from '../components/CallbackHandler'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'StitchPro – Professional Embroidery Digitizing & Vector Art' },
      {
        name: 'description',
        content:
          'Premium embroidery digitizing, vector tracing, logo digitizing and custom patches. Fast turnaround, pro quality, secure client portal.',
      },
      { name: 'keywords', content: 'embroidery digitizing, vector tracing, logo digitizing, custom patches, embroidery design service' },
      { property: 'og:title', content: 'StitchPro – Professional Embroidery Digitizing' },
      { property: 'og:description', content: 'Premium embroidery digitizing and vector art services with fast turnaround.' },
      { property: 'og:type', content: 'website' },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <IdentityProvider>
          <CallbackHandler>
            <SiteNav />
            <main className="page-enter">{children}</main>
          </CallbackHandler>
        </IdentityProvider>
        <Scripts />
      </body>
    </html>
  )
}

function SiteNav() {
  const { user, ready, logout } = useIdentity()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav
      style={{
        background: 'rgba(7,7,14,0.92)',
        borderBottom: '1px solid rgba(0,212,255,0.12)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none' }} className="flex items-center gap-2">
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #00d4ff, #ffd700)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            🪡
          </div>
          <span
            style={{
              fontWeight: 800,
              fontSize: '1.15rem',
              background: 'linear-gradient(90deg, #00d4ff, #ffd700)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            StitchPro
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link to="/" className="nav-link">Home</Link>
          <a href="/#services" className="nav-link">Services</a>
          <a href="/#portfolio" className="nav-link">Portfolio</a>
          <a href="/#pricing" className="nav-link">Pricing</a>
          <a href="/#faq" className="nav-link">FAQ</a>
        </div>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-3">
          {ready && user ? (
            <>
              <Link to="/dashboard" className="btn-outline btn-sm">
                Dashboard
              </Link>
              {user.roles?.includes('admin') && (
                <Link to="/admin" className="btn-outline btn-sm" style={{ borderColor: 'var(--gold)', color: 'var(--gold)' }}>
                  Admin
                </Link>
              )}
              <button
                onClick={() => logout()}
                className="nav-link"
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/login" className="btn-neon btn-sm">
                Client Portal
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden p-2"
          onClick={() => setMobileOpen(!mobileOpen)}
          style={{ background: 'none', border: 'none', color: '#e0e0f0', cursor: 'pointer', fontSize: 22 }}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          style={{ background: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)', padding: '1rem' }}
          className="md:hidden flex flex-col gap-3"
        >
          <Link to="/" className="nav-link" onClick={() => setMobileOpen(false)}>Home</Link>
          <a href="/#services" className="nav-link" onClick={() => setMobileOpen(false)}>Services</a>
          <a href="/#portfolio" className="nav-link" onClick={() => setMobileOpen(false)}>Portfolio</a>
          <a href="/#pricing" className="nav-link" onClick={() => setMobileOpen(false)}>Pricing</a>
          <a href="/#faq" className="nav-link" onClick={() => setMobileOpen(false)}>FAQ</a>
          {ready && user ? (
            <>
              <Link to="/dashboard" className="btn-neon" onClick={() => setMobileOpen(false)}>Dashboard</Link>
              <button onClick={() => { logout(); setMobileOpen(false) }} className="nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn-neon" onClick={() => setMobileOpen(false)}>Login / Sign Up</Link>
          )}
        </div>
      )}
    </nav>
  )
}
