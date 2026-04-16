import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useIdentity } from '../lib/identity-context'

export const Route = createFileRoute('/orders/new')({
  component: NewOrderPage,
})

const SERVICES = [
  {
    id: 'embroidery_digitizing',
    label: 'Embroidery Digitizing',
    icon: '🪡',
    desc: 'Convert any image into embroidery-ready DST/PES files',
    basePrice: 'From $10/1k stitches',
  },
  {
    id: 'vector_tracing',
    label: 'Vector Tracing',
    icon: '✏️',
    desc: 'Convert raster images to clean scalable vector art (AI/EPS/SVG)',
    basePrice: 'From $15/design',
  },
  {
    id: 'logo_digitizing',
    label: 'Logo Digitizing',
    icon: '🎨',
    desc: 'Professional logo digitizing for embroidery machines',
    basePrice: 'From $25/logo',
  },
  {
    id: 'custom_patches',
    label: 'Custom Patches',
    icon: '🏅',
    desc: 'Design-ready files for iron-on and sew-on custom patches',
    basePrice: 'From $30/patch',
  },
]

const FABRIC_TYPES = ['Cotton', 'Polyester', 'Denim', 'Canvas', 'Fleece', 'Twill', 'Leather', 'Cap', 'Other']

function NewOrderPage() {
  const { user, ready } = useIdentity()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    serviceType: '',
    fileName: '',
    fileSize: 0,
    width: '',
    height: '',
    colors: '',
    stitchCount: '',
    fabricType: '',
    notes: '',
  })

  if (ready && !user) {
    navigate({ to: '/login' })
    return null
  }

  const set = (k: keyof typeof form, v: string | number) => setForm((f) => ({ ...f, [k]: v }))

  const calcEstimatedPrice = () => {
    if (form.serviceType === 'embroidery_digitizing' && form.stitchCount) {
      return Math.max(25, Math.ceil(Number(form.stitchCount) / 1000) * 10)
    }
    const prices: Record<string, number> = {
      vector_tracing: 25,
      logo_digitizing: 45,
      custom_patches: 40,
    }
    return prices[form.serviceType] ?? 35
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.serviceType) { setError('Please select a service type.'); return }
    if (!form.fileName) { setError('Please enter a file name.'); return }

    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceType: form.serviceType,
          fileName: form.fileName,
          fileSize: form.fileSize,
          width: form.width ? Number(form.width) : undefined,
          height: form.height ? Number(form.height) : undefined,
          colors: form.colors ? Number(form.colors) : undefined,
          stitchCount: form.stitchCount ? Number(form.stitchCount) : undefined,
          fabricType: form.fabricType || undefined,
          notes: form.notes || undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Failed to create order')
      }

      await res.json()
      navigate({ to: '/dashboard' })
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ background: 'var(--bg-primary)', minHeight: '100vh' }} className="bg-grid">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link to="/dashboard" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem' }}>
            ← Back to Dashboard
          </Link>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: 12 }}>
            Place New <span className="text-neon-blue">Order</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
            Fill in the details below and our team will get started within 24 hours.
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex gap-2 mb-8">
          {[
            { n: 1, label: 'Service' },
            { n: 2, label: 'File Details' },
            { n: 3, label: 'Specifications' },
            { n: 4, label: 'Review' },
          ].map(({ n, label }) => (
            <div key={n} className="flex items-center gap-2 flex-1">
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background:
                    step > n ? 'var(--neon-blue)' : step === n ? 'rgba(0,212,255,0.2)' : 'rgba(255,255,255,0.05)',
                  border: `2px solid ${step >= n ? 'var(--neon-blue)' : 'var(--border-subtle)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: step >= n ? (step > n ? '#000' : 'var(--neon-blue)') : 'var(--text-muted)',
                  flexShrink: 0,
                  transition: 'all 0.3s',
                }}
              >
                {step > n ? '✓' : n}
              </div>
              <span style={{ fontSize: '0.78rem', color: step >= n ? '#e0e0f0' : 'var(--text-muted)', fontWeight: step === n ? 600 : 400 }}>
                {label}
              </span>
              {n < 4 && <div style={{ flex: 1, height: 1, background: step > n ? 'var(--neon-blue)' : 'var(--border-subtle)', transition: 'background 0.3s' }} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Service Selection */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 20 }}>Select a Service</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                {SERVICES.map((s) => (
                  <button
                    type="button"
                    key={s.id}
                    onClick={() => { set('serviceType', s.id); setStep(2) }}
                    className="card-dark rounded-xl p-5 text-left transition-all"
                    style={{
                      border: form.serviceType === s.id ? '2px solid var(--neon-blue)' : '1px solid var(--border-subtle)',
                      boxShadow: form.serviceType === s.id ? '0 0 20px rgba(0,212,255,0.15)' : 'none',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontSize: 32, marginBottom: 10 }}>{s.icon}</div>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: 6 }}>{s.label}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: 10, lineHeight: 1.5 }}>{s.desc}</div>
                    <div style={{ color: 'var(--gold)', fontSize: '0.82rem', fontWeight: 700 }}>{s.basePrice}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: File Details */}
          {step === 2 && (
            <div className="flex flex-col gap-5">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>File Details</h2>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  File Name <span style={{ color: '#ff6060' }}>*</span>
                </label>
                <input
                  type="text"
                  className="input-dark"
                  placeholder="e.g. company-logo.png"
                  value={form.fileName}
                  onChange={(e) => set('fileName', e.target.value)}
                  required
                />
                <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginTop: 4 }}>
                  Accepted formats: PNG, JPG, AI, EPS, PDF, SVG. Max file size: 50MB.
                </p>
              </div>

              <div
                style={{
                  border: '2px dashed rgba(0,212,255,0.25)',
                  borderRadius: '0.75rem',
                  padding: '3rem 2rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
                onDragOver={(e) => e.preventDefault()}
              >
                <div style={{ fontSize: 40, marginBottom: 12 }}>📤</div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>Drag & Drop Your File</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>
                  or click to browse (file upload requires deployment)
                </div>
                <input
                  type="file"
                  accept=".png,.jpg,.jpeg,.ai,.eps,.pdf,.svg"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) { set('fileName', f.name); set('fileSize', f.size) }
                  }}
                  style={{ display: 'none' }}
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  Browse Files
                </label>
              </div>

              <div className="flex gap-3 mt-2">
                <button type="button" className="btn-outline" onClick={() => setStep(1)}>← Back</button>
                <button type="button" className="btn-neon" onClick={() => { if (!form.fileName) { setError('Please enter a file name'); return } setError(''); setStep(3) }}>
                  Next →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Specifications */}
          {step === 3 && (
            <div className="flex flex-col gap-5">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Design Specifications</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    Width (inches)
                  </label>
                  <input type="number" className="input-dark" placeholder="e.g. 4" value={form.width} onChange={(e) => set('width', e.target.value)} min="0" step="0.1" />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    Height (inches)
                  </label>
                  <input type="number" className="input-dark" placeholder="e.g. 3" value={form.height} onChange={(e) => set('height', e.target.value)} min="0" step="0.1" />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                    Number of Colors
                  </label>
                  <input type="number" className="input-dark" placeholder="e.g. 5" value={form.colors} onChange={(e) => set('colors', e.target.value)} min="1" max="20" />
                </div>
                {form.serviceType === 'embroidery_digitizing' && (
                  <div>
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                      Estimated Stitch Count
                    </label>
                    <input type="number" className="input-dark" placeholder="e.g. 8000" value={form.stitchCount} onChange={(e) => set('stitchCount', e.target.value)} min="1000" />
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 3 }}>Affects pricing ($10 per 1,000 stitches)</p>
                  </div>
                )}
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Fabric Type
                </label>
                <select className="input-dark" value={form.fabricType} onChange={(e) => set('fabricType', e.target.value)}>
                  <option value="">Select fabric type…</option>
                  {FABRIC_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                  Special Instructions / Notes
                </label>
                <textarea
                  className="input-dark"
                  placeholder="Any specific requirements, color codes, stitch direction preferences…"
                  value={form.notes}
                  onChange={(e) => set('notes', e.target.value)}
                  rows={4}
                  style={{ resize: 'vertical' }}
                />
              </div>
              <div className="flex gap-3">
                <button type="button" className="btn-outline" onClick={() => setStep(2)}>← Back</button>
                <button type="button" className="btn-neon" onClick={() => setStep(4)}>Review Order →</button>
              </div>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="flex flex-col gap-6">
              <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Review Your Order</h2>
              <div className="card-dark rounded-xl p-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  {[
                    ['Service', SERVICES.find((s) => s.id === form.serviceType)?.label ?? '—'],
                    ['File Name', form.fileName || '—'],
                    ['Width', form.width ? `${form.width}"` : '—'],
                    ['Height', form.height ? `${form.height}"` : '—'],
                    ['Colors', form.colors || '—'],
                    form.stitchCount ? ['Stitch Count', Number(form.stitchCount).toLocaleString()] : null,
                    form.fabricType ? ['Fabric', form.fabricType] : null,
                    ['Estimated Delivery', '24–48 hours'],
                  ]
                    .filter(Boolean)
                    .map((row) => (
                      <div key={row![0]}>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: 2 }}>{row![0]}</div>
                        <div style={{ fontWeight: 600 }}>{row![1]}</div>
                      </div>
                    ))}
                </div>
                {form.notes && (
                  <div style={{ marginTop: 16, padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem', marginBottom: 4 }}>Notes</div>
                    <div style={{ fontSize: '0.88rem' }}>{form.notes}</div>
                  </div>
                )}
                <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-subtle)' }}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Estimated Price</div>
                      <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--gold)' }}>
                        ${calcEstimatedPrice().toFixed(2)}
                      </div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                        Final price confirmed after review
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      <div>⚡ 24–48hr turnaround</div>
                      <div>🔒 Secure & confidential</div>
                      <div>✅ Unlimited revisions</div>
                    </div>
                  </div>
                </div>
              </div>

              {error && (
                <div style={{ background: 'rgba(255,80,80,0.12)', border: '1px solid rgba(255,80,80,0.3)', color: '#ff8080', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.88rem' }}>
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button type="button" className="btn-outline" onClick={() => setStep(3)}>← Back</button>
                <button type="submit" className="btn-gold" disabled={submitting} style={{ flex: 1, justifyContent: 'center' }}>
                  {submitting ? <><span className="spinner" /> Placing Order…</> : '🚀 Place Order'}
                </button>
              </div>

              <div style={{ display: 'flex', gap: 24, color: 'var(--text-muted)', fontSize: '0.78rem', justifyContent: 'center' }}>
                <span>🔒 SSL Encrypted</span>
                <span>💳 Secure Payment via Stripe</span>
                <span>📧 Email Confirmation</span>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
