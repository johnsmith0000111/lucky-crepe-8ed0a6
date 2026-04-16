import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useIdentity } from '../lib/identity-context'
import type { Order } from '../lib/types'

export const Route = createFileRoute('/dashboard')({
  component: DashboardPage,
})

const SERVICE_LABELS: Record<string, string> = {
  embroidery_digitizing: 'Embroidery Digitizing',
  vector_tracing: 'Vector Tracing',
  logo_digitizing: 'Logo Digitizing',
  custom_patches: 'Custom Patches',
}

function generateInvoicePDF(order: Order) {
  const lines = [
    `INVOICE`,
    ``,
    `StitchPro Professional Services`,
    `support@stitchpro.com`,
    ``,
    `Invoice #: SP-${order.id.slice(0, 8).toUpperCase()}`,
    `Date: ${new Date(order.createdAt).toLocaleDateString()}`,
    ``,
    `Bill To:`,
    `${order.userName}`,
    `${order.userEmail}`,
    ``,
    `─────────────────────────────────`,
    `SERVICE                     PRICE`,
    `─────────────────────────────────`,
    `${SERVICE_LABELS[order.serviceType] ?? order.serviceType}       $${order.price.toFixed(2)}`,
    ``,
    `File: ${order.fileName}`,
    order.stitchCount ? `Stitch Count: ${order.stitchCount.toLocaleString()}` : '',
    order.colors ? `Colors: ${order.colors}` : '',
    `─────────────────────────────────`,
    `TOTAL:                    $${order.price.toFixed(2)}`,
    ``,
    `Payment Status: ${order.paymentStatus === 'paid' ? 'PAID' : 'PENDING'}`,
    ``,
    `Thank you for choosing StitchPro!`,
  ]

  const content = lines.filter((l) => l !== null).join('\n')
  const blob = new Blob([content], { type: 'text/plain' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `StitchPro-Invoice-${order.id.slice(0, 8).toUpperCase()}.txt`
  a.click()
  URL.revokeObjectURL(url)
}

function DashboardPage() {
  const { user, ready, logout } = useIdentity()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [activeTab, setActiveTab] = useState<'orders' | 'new' | 'profile'>('orders')

  useEffect(() => {
    if (ready && !user) navigate({ to: '/login' })
  }, [ready, user, navigate])

  useEffect(() => {
    if (user) {
      setLoadingOrders(true)
      fetch('/api/orders')
        .then((r) => r.json())
        .then((data) => {
          setOrders(Array.isArray(data) ? data : [])
        })
        .catch(console.error)
        .finally(() => setLoadingOrders(false))
    }
  }, [user])

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    )
  }

  if (!user) return null

  const statusCounts = {
    pending: orders.filter((o) => o.status === 'pending').length,
    in_progress: orders.filter((o) => o.status === 'in_progress').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    delivered: orders.filter((o) => o.status === 'delivered').length,
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4 }}>
              Welcome back,{' '}
              <span className="text-neon-blue">{user.name?.split(' ')[0] || 'Client'}</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user.email}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/orders/new" className="btn-gold btn-sm">
              + New Order
            </Link>
            <button
              onClick={() => logout().then(() => navigate({ to: '/' }))}
              className="btn-outline btn-sm"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pending', count: statusCounts.pending, color: '#ffaa00', status: 'pending' },
            { label: 'In Progress', count: statusCounts.in_progress, color: 'var(--neon-blue)', status: 'in_progress' },
            { label: 'Completed', count: statusCounts.completed, color: '#00e060', status: 'completed' },
            { label: 'Delivered', count: statusCounts.delivered, color: 'var(--gold)', status: 'delivered' },
          ].map((s) => (
            <div key={s.status} className="card-dark rounded-xl p-5">
              <div style={{ fontSize: '2rem', fontWeight: 900, color: s.color }}>{s.count}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6" style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: 0 }}>
          {[
            { key: 'orders', label: '📋 My Orders' },
            { key: 'profile', label: '👤 Profile' },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as 'orders' | 'new' | 'profile')}
              style={{
                padding: '0.6rem 1.25rem',
                background: 'none',
                border: 'none',
                borderBottom: activeTab === t.key ? '2px solid var(--neon-blue)' : '2px solid transparent',
                color: activeTab === t.key ? 'var(--neon-blue)' : 'var(--text-muted)',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.9rem',
                marginBottom: -1,
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Orders Table */}
        {activeTab === 'orders' && (
          <div>
            {loadingOrders ? (
              <div className="flex justify-center py-12">
                <div className="spinner" style={{ width: 36, height: 36 }} />
              </div>
            ) : orders.length === 0 ? (
              <div
                className="card-dark rounded-2xl p-12 text-center"
                style={{ border: '1px dashed rgba(0,212,255,0.2)' }}
              >
                <div style={{ fontSize: 48, marginBottom: 16 }}>🪡</div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>No orders yet</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>
                  Place your first embroidery digitizing order to get started.
                </p>
                <Link to="/orders/new" className="btn-neon">
                  Place Your First Order
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} onDownloadInvoice={generateInvoicePDF} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Profile */}
        {activeTab === 'profile' && (
          <div className="card-dark rounded-2xl p-6" style={{ maxWidth: 520 }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>Account Information</h3>
            <div className="flex flex-col gap-4">
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Full Name
                </label>
                <div className="input-dark" style={{ cursor: 'default' }}>{user.name || '—'}</div>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Email Address
                </label>
                <div className="input-dark" style={{ cursor: 'default' }}>{user.email}</div>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Account Role
                </label>
                <div className="input-dark" style={{ cursor: 'default', textTransform: 'capitalize' }}>
                  {user.roles?.join(', ') || 'User'}
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
                  Total Orders
                </label>
                <div className="input-dark" style={{ cursor: 'default' }}>{orders.length}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function OrderCard({ order, onDownloadInvoice }: { order: Order; onDownloadInvoice: (o: Order) => void }) {
  const [expanded, setExpanded] = useState(false)

  const statusColors: Record<string, string> = {
    pending: '#ffaa00',
    in_progress: 'var(--neon-blue)',
    completed: '#00e060',
    delivered: 'var(--gold)',
  }

  const timelineIcons: Record<string, string> = {
    pending: '📬',
    in_progress: '⚙️',
    completed: '✅',
    delivered: '📦',
  }

  return (
    <div className="card-dark rounded-xl overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-5 cursor-pointer flex-wrap gap-3"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4 flex-wrap">
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'rgba(0,212,255,0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              flexShrink: 0,
            }}
          >
            🪡
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
              {SERVICE_LABELS[order.serviceType] ?? order.serviceType}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 2 }}>
              {order.fileName} · {new Date(order.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <span className={`status-badge status-${order.status}`}>
            {order.status.replace('_', ' ')}
          </span>
          <span style={{ color: 'var(--gold)', fontWeight: 700 }}>${order.price.toFixed(2)}</span>
          <span
            style={{
              color: order.paymentStatus === 'paid' ? '#00e060' : '#ffaa00',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}
          >
            {order.paymentStatus === 'paid' ? '💳 Paid' : '⏳ Unpaid'}
          </span>
          <span style={{ color: 'var(--text-muted)', fontSize: 18 }}>{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Expanded */}
      {expanded && (
        <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '1.25rem 1.5rem' }}>
          <div className="grid md:grid-cols-2 gap-6">
            {/* Details */}
            <div>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Order Details
              </h4>
              <div className="flex flex-col gap-2">
                {[
                  ['Order ID', `SP-${order.id.slice(0, 8).toUpperCase()}`],
                  ['Service', SERVICE_LABELS[order.serviceType]],
                  ['File', order.fileName],
                  order.stitchCount ? ['Stitch Count', order.stitchCount.toLocaleString()] : null,
                  order.colors ? ['Colors', String(order.colors)] : null,
                  order.width && order.height ? ['Size', `${order.width}" × ${order.height}"`] : null,
                  order.fabricType ? ['Fabric', order.fabricType] : null,
                  ['Est. Delivery', order.estimatedDelivery ? new Date(order.estimatedDelivery).toLocaleDateString() : 'TBD'],
                ]
                  .filter(Boolean)
                  .map((row) => (
                    <div key={row![0]} className="flex justify-between" style={{ fontSize: '0.85rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{row![0]}</span>
                      <span style={{ fontWeight: 500 }}>{row![1]}</span>
                    </div>
                  ))}
              </div>

              {order.notes && (
                <div style={{ marginTop: 12, padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  <strong style={{ color: '#e0e0f0' }}>Notes:</strong> {order.notes}
                </div>
              )}
            </div>

            {/* Timeline */}
            <div>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Order Timeline
              </h4>
              <div className="flex flex-col gap-4">
                {order.timeline.map((t, i) => (
                  <div key={i} className="timeline-item">
                    <div
                      className="timeline-dot"
                      style={{ background: statusColors[t.status] ?? 'var(--neon-blue)' }}
                    />
                    <div style={{ paddingLeft: '0.25rem' }}>
                      <div className="flex items-center gap-2">
                        <span style={{ fontSize: 14 }}>{timelineIcons[t.status] ?? '•'}</span>
                        <span style={{ fontWeight: 600, fontSize: '0.85rem', color: statusColors[t.status] ?? '#e0e0f0', textTransform: 'capitalize' }}>
                          {t.status.replace('_', ' ')}
                        </span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                          {new Date(t.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 2 }}>{t.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-5 flex-wrap">
            <button onClick={() => onDownloadInvoice(order)} className="btn-outline btn-sm">
              📄 Download Invoice
            </button>
            {order.paymentStatus === 'unpaid' && (
              <Link to="/orders/$orderId" params={{ orderId: order.id }} className="btn-gold btn-sm">
                💳 Pay Now – ${order.price.toFixed(2)}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
