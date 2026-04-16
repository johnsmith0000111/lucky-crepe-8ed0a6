import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useIdentity } from '../lib/identity-context'
import type { Order } from '../lib/types'

export const Route = createFileRoute('/orders/$orderId')({
  component: OrderDetailPage,
})

const SERVICE_LABELS: Record<string, string> = {
  embroidery_digitizing: 'Embroidery Digitizing',
  vector_tracing: 'Vector Tracing',
  logo_digitizing: 'Logo Digitizing',
  custom_patches: 'Custom Patches',
}

const STATUS_STEPS = ['pending', 'in_progress', 'completed', 'delivered'] as const

function OrderDetailPage() {
  const { orderId } = Route.useParams()
  const { user, ready } = useIdentity()
  const navigate = useNavigate()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [paymentLoading, setPaymentLoading] = useState(false)
  const [paymentMsg, setPaymentMsg] = useState('')

  useEffect(() => {
    if (ready && !user) navigate({ to: '/login' })
  }, [ready, user, navigate])

  useEffect(() => {
    if (!user) return
    fetch(`/api/orders/${orderId}`)
      .then((r) => {
        if (!r.ok) throw new Error('Order not found')
        return r.json()
      })
      .then((data) => setOrder(data))
      .catch(() => navigate({ to: '/dashboard' }))
      .finally(() => setLoading(false))
  }, [user, orderId, navigate])

  const handlePayWithStripe = async () => {
    if (!order) return
    setPaymentLoading(true)
    setPaymentMsg('')
    try {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: order.price, orderId: order.id, userEmail: order.userEmail }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Payment setup failed. Ensure Stripe is configured.')
      }

      const { clientSecret } = await res.json()
      // In production, load Stripe.js and use clientSecret to complete payment
      setPaymentMsg(`Payment intent created. Client secret: ${clientSecret.slice(0, 20)}… (Stripe.js integration required to complete checkout)`)
    } catch (err: unknown) {
      setPaymentMsg(`⚠️ ${err instanceof Error ? err.message : 'Payment failed'}`)
    } finally {
      setPaymentLoading(false)
    }
  }

  if (!ready || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    )
  }

  if (!order) return null

  const currentStepIndex = STATUS_STEPS.indexOf(order.status as typeof STATUS_STEPS[number])

  const statusColors: Record<string, string> = {
    pending: '#ffaa00',
    in_progress: 'var(--neon-blue)',
    completed: '#00e060',
    delivered: 'var(--gold)',
  }

  const stepIcons = ['📬', '⚙️', '✅', '📦']
  const stepLabels = ['Order Received', 'In Progress', 'Completed', 'Delivered']

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <div className="mb-6">
          <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem' }}>
            ← Back to Dashboard
          </Link>
        </div>

        {/* Order Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              Order <span className="text-neon-blue">SP-{order.id.slice(0, 8).toUpperCase()}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: '0.88rem' }}>
              {SERVICE_LABELS[order.serviceType]} · Placed {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <span className={`status-badge status-${order.status}`} style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
            {order.status.replace('_', ' ')}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="card-dark rounded-2xl p-6 mb-6">
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 24, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Order Progress
          </h3>
          <div className="relative">
            {/* Track */}
            <div style={{ position: 'absolute', top: 20, left: '12.5%', right: '12.5%', height: 2, background: 'var(--border-subtle)' }} />
            <div
              style={{
                position: 'absolute',
                top: 20,
                left: '12.5%',
                width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 75}%`,
                height: 2,
                background: 'linear-gradient(90deg, var(--neon-blue), var(--gold))',
                transition: 'width 1s ease',
              }}
            />

            {/* Steps */}
            <div className="flex justify-between relative">
              {STATUS_STEPS.map((s, i) => (
                <div key={s} className="flex flex-col items-center" style={{ flex: 1 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background:
                        i <= currentStepIndex
                          ? `linear-gradient(135deg, var(--neon-blue), ${i === currentStepIndex ? 'var(--gold)' : 'var(--neon-blue)'})`
                          : 'var(--bg-secondary)',
                      border: `2px solid ${i <= currentStepIndex ? 'var(--neon-blue)' : 'var(--border-subtle)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 18,
                      boxShadow: i <= currentStepIndex ? '0 0 16px rgba(0,212,255,0.4)' : 'none',
                      transition: 'all 0.5s ease',
                      zIndex: 1,
                    }}
                  >
                    {stepIcons[i]}
                  </div>
                  <div
                    style={{
                      marginTop: 10,
                      fontSize: '0.75rem',
                      fontWeight: i === currentStepIndex ? 700 : 400,
                      color: i <= currentStepIndex ? '#e0e0f0' : 'var(--text-muted)',
                      textAlign: 'center',
                    }}
                  >
                    {stepLabels[i]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {order.estimatedDelivery && (
            <div
              style={{
                marginTop: 24,
                padding: '0.75rem 1rem',
                background: 'rgba(0,212,255,0.05)',
                border: '1px solid rgba(0,212,255,0.15)',
                borderRadius: '0.5rem',
                fontSize: '0.85rem',
              }}
            >
              <span style={{ color: 'var(--text-muted)' }}>Estimated delivery:</span>{' '}
              <strong style={{ color: 'var(--neon-blue)' }}>
                {new Date(order.estimatedDelivery).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </strong>
            </div>
          )}
        </div>

        {/* Two-column details */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Order Info */}
          <div className="card-dark rounded-2xl p-6">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Order Details
            </h3>
            <div className="flex flex-col gap-3">
              {[
                ['Service', SERVICE_LABELS[order.serviceType]],
                ['File', order.fileName],
                order.width && order.height ? ['Dimensions', `${order.width}" × ${order.height}"`] : null,
                order.colors ? ['Colors', String(order.colors)] : null,
                order.stitchCount ? ['Stitch Count', order.stitchCount.toLocaleString()] : null,
                order.fabricType ? ['Fabric Type', order.fabricType] : null,
              ]
                .filter(Boolean)
                .map((row) => (
                  <div key={row![0]} className="flex justify-between items-start gap-4" style={{ fontSize: '0.88rem' }}>
                    <span style={{ color: 'var(--text-muted)', flexShrink: 0 }}>{row![0]}</span>
                    <span style={{ fontWeight: 500, textAlign: 'right' }}>{row![1]}</span>
                  </div>
                ))}
              {order.notes && (
                <div style={{ marginTop: 8, padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: '#e0e0f0' }}>Notes: </strong>{order.notes}
                </div>
              )}
            </div>
          </div>

          {/* Payment */}
          <div className="card-dark rounded-2xl p-6">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Payment
            </h3>
            <div className="flex flex-col gap-3">
              <div className="flex justify-between" style={{ fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{SERVICE_LABELS[order.serviceType]}</span>
                <span style={{ fontWeight: 600 }}>${order.price.toFixed(2)}</span>
              </div>
              <div className="flex justify-between" style={{ fontSize: '0.88rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Processing</span>
                <span style={{ fontWeight: 600 }}>$0.00</span>
              </div>
              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />
              <div className="flex justify-between">
                <span style={{ fontWeight: 700 }}>Total</span>
                <span style={{ fontWeight: 900, color: 'var(--gold)', fontSize: '1.2rem' }}>${order.price.toFixed(2)}</span>
              </div>

              <div style={{ marginTop: 8 }}>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '0.4rem 0.9rem',
                    borderRadius: '9999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: order.paymentStatus === 'paid' ? 'rgba(0,255,100,0.12)' : 'rgba(255,165,0,0.12)',
                    color: order.paymentStatus === 'paid' ? '#00e060' : '#ffaa00',
                    border: `1px solid ${order.paymentStatus === 'paid' ? 'rgba(0,255,100,0.3)' : 'rgba(255,165,0,0.3)'}`,
                  }}
                >
                  {order.paymentStatus === 'paid' ? '✓ Payment Complete' : '⏳ Payment Pending'}
                </span>
              </div>

              {order.paymentStatus === 'unpaid' && (
                <div className="flex flex-col gap-2 mt-2">
                  <button
                    onClick={handlePayWithStripe}
                    className="btn-neon"
                    style={{ justifyContent: 'center' }}
                    disabled={paymentLoading}
                  >
                    {paymentLoading ? <span className="spinner" /> : '💳'}
                    {paymentLoading ? 'Processing…' : `Pay with Stripe – $${order.price.toFixed(2)}`}
                  </button>
                  {paymentMsg && (
                    <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{paymentMsg}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="card-dark rounded-2xl p-6">
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 20, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Activity Timeline
          </h3>
          <div className="flex flex-col gap-5">
            {order.timeline.map((t, i) => (
              <div key={i} className="timeline-item">
                <div
                  className="timeline-dot"
                  style={{ background: statusColors[t.status] ?? 'var(--neon-blue)', width: 14, height: 14 }}
                />
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span
                      style={{
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        color: statusColors[t.status] ?? '#e0e0f0',
                        fontSize: '0.9rem',
                      }}
                    >
                      {t.status.replace('_', ' ')}
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                      {new Date(t.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p style={{ color: '#c0c0d8', fontSize: '0.85rem', marginTop: 4 }}>{t.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
