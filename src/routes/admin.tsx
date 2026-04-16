import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useIdentity } from '../lib/identity-context'
import type { Order } from '../lib/types'

export const Route = createFileRoute('/admin')({
  component: AdminPage,
})

const SERVICE_LABELS: Record<string, string> = {
  embroidery_digitizing: 'Embroidery Digitizing',
  vector_tracing: 'Vector Tracing',
  logo_digitizing: 'Logo Digitizing',
  custom_patches: 'Custom Patches',
}

const STATUSES = ['pending', 'in_progress', 'completed', 'delivered'] as const

function AdminPage() {
  const { user, ready } = useIdentity()
  const navigate = useNavigate()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<string>('all')
  const [updating, setUpdating] = useState<string | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (ready) {
      if (!user) navigate({ to: '/login' })
      else if (!user.roles?.includes('admin')) navigate({ to: '/dashboard' })
    }
  }, [ready, user, navigate])

  const fetchOrders = () => {
    if (!user?.roles?.includes('admin')) return
    setLoading(true)
    fetch('/api/orders')
      .then((r) => r.json())
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchOrders()
  }, [user])

  const updateStatus = async (orderId: string, status: string) => {
    setUpdating(orderId)
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (res.ok) {
        const updated = await res.json()
        setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)))
      }
    } finally {
      setUpdating(null)
    }
  }

  const deleteOrder = async (orderId: string) => {
    if (!confirm('Delete this order? This cannot be undone.')) return
    await fetch(`/api/orders/${orderId}`, { method: 'DELETE' })
    setOrders((prev) => prev.filter((o) => o.id !== orderId))
  }

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary)' }}>
        <div className="spinner" style={{ width: 40, height: 40 }} />
      </div>
    )
  }
  if (!user?.roles?.includes('admin')) return null

  const filtered = orders.filter((o) => {
    const matchesFilter = filter === 'all' || o.status === filter
    const matchesSearch =
      !search ||
      o.userName.toLowerCase().includes(search.toLowerCase()) ||
      o.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      o.fileName.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    return matchesFilter && matchesSearch
  })

  const revenue = orders.filter((o) => o.paymentStatus === 'paid').reduce((sum, o) => sum + o.price, 0)
  const pending = orders.filter((o) => o.paymentStatus === 'unpaid').reduce((sum, o) => sum + o.price, 0)

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              <span className="text-gold">⚙️ Admin</span> Panel
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: 4 }}>
              Manage orders, update statuses, and track revenue
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={fetchOrders} className="btn-outline btn-sm">
              🔄 Refresh
            </button>
            <Link to="/dashboard" className="btn-outline btn-sm">
              Client View
            </Link>
          </div>
        </div>

        {/* Revenue Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Orders', value: orders.length, color: 'var(--neon-blue)', prefix: '' },
            { label: 'Total Revenue', value: revenue.toFixed(2), color: '#00e060', prefix: '$' },
            { label: 'Pending Payments', value: pending.toFixed(2), color: '#ffaa00', prefix: '$' },
            {
              label: 'Active Orders',
              value: orders.filter((o) => o.status === 'in_progress').length,
              color: 'var(--gold)',
              prefix: '',
            },
          ].map((s) => (
            <div key={s.label} className="card-dark rounded-xl p-5">
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: s.color }}>
                {s.prefix}{typeof s.value === 'number' ? s.value : s.value}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-6 flex-wrap items-center">
          <input
            type="text"
            className="input-dark"
            placeholder="Search by name, email, file…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 280 }}
          />
          <div className="flex gap-2 flex-wrap">
            {(['all', ...STATUSES] as string[]).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                style={{
                  padding: '0.4rem 0.9rem',
                  border: `1px solid ${filter === s ? 'var(--neon-blue)' : 'var(--border-subtle)'}`,
                  background: filter === s ? 'rgba(0,212,255,0.1)' : 'transparent',
                  color: filter === s ? 'var(--neon-blue)' : 'var(--text-muted)',
                  borderRadius: '0.4rem',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  textTransform: 'capitalize',
                  transition: 'all 0.2s',
                }}
              >
                {s.replace('_', ' ')} {s !== 'all' && `(${orders.filter((o) => o.status === s).length})`}
              </button>
            ))}
          </div>
        </div>

        {/* Orders Table */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="spinner" style={{ width: 40, height: 40 }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card-dark rounded-xl p-12 text-center">
            <div style={{ color: 'var(--text-muted)' }}>No orders found</div>
          </div>
        ) : (
          <div className="card-dark rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(255,255,255,0.02)' }}>
                    {['Order ID', 'Client', 'Service', 'File', 'Price', 'Payment', 'Status', 'Date', 'Actions'].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: '0.9rem 1rem',
                          textAlign: 'left',
                          color: 'var(--text-muted)',
                          fontWeight: 600,
                          textTransform: 'uppercase',
                          letterSpacing: '0.05em',
                          fontSize: '0.75rem',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((order, i) => (
                    <tr
                      key={order.id}
                      style={{
                        borderBottom: '1px solid var(--border-subtle)',
                        background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                        transition: 'background 0.2s',
                      }}
                    >
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                        <code style={{ color: 'var(--neon-blue)', fontSize: '0.78rem' }}>
                          SP-{order.id.slice(0, 8).toUpperCase()}
                        </code>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: 600 }}>{order.userName}</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{order.userEmail}</div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>
                        {SERVICE_LABELS[order.serviceType]}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {order.fileName}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap', color: 'var(--gold)', fontWeight: 700 }}>
                        ${order.price.toFixed(2)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                        <span
                          style={{
                            color: order.paymentStatus === 'paid' ? '#00e060' : '#ffaa00',
                            fontWeight: 600,
                            fontSize: '0.78rem',
                          }}
                        >
                          {order.paymentStatus === 'paid' ? '✓ Paid' : '⏳ Unpaid'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                        <select
                          value={order.status}
                          onChange={(e) => updateStatus(order.id, e.target.value)}
                          disabled={updating === order.id}
                          className="input-dark"
                          style={{ padding: '0.3rem 0.6rem', width: 'auto', fontSize: '0.78rem' }}
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', whiteSpace: 'nowrap' }}>
                        <button
                          onClick={() => deleteOrder(order.id)}
                          style={{
                            background: 'rgba(255,60,60,0.1)',
                            border: '1px solid rgba(255,60,60,0.3)',
                            color: '#ff6060',
                            padding: '0.25rem 0.6rem',
                            borderRadius: '0.35rem',
                            cursor: 'pointer',
                            fontSize: '0.78rem',
                            fontWeight: 600,
                          }}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
