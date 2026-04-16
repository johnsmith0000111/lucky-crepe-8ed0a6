import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect, useRef } from 'react'
import { ChevronDown, Upload, FileText, Zap, Award, Users, Clock, CheckCircle, Star } from 'lucide-react'

export const Route = createFileRoute('/')({
  component: Home,
})

/* ─── Scroll Reveal Hook ─── */
function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible')
        })
      },
      { threshold: 0.1 }
    )
    const els = document.querySelectorAll('.reveal, .reveal-left, .reveal-right')
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

/* ─── Animated Counter ─── */
function AnimatedCounter({
  target,
  suffix = '',
  label,
  delay = 0,
}: {
  target: number
  suffix?: string
  label: string
  delay?: number
}) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true
        setTimeout(() => {
          let current = 0
          const step = target / 60
          const timer = setInterval(() => {
            current += step
            if (current >= target) {
              setCount(target)
              clearInterval(timer)
            } else {
              setCount(Math.floor(current))
            }
          }, 24)
        }, delay)
      }
    })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [target, delay])

  return (
    <div ref={ref} className="text-center">
      <div className="text-neon-blue" style={{ fontSize: '3rem', fontWeight: 900, lineHeight: 1 }}>
        {count.toLocaleString()}
        {suffix}
      </div>
      <div style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.9rem', fontWeight: 500 }}>{label}</div>
    </div>
  )
}

/* ─── Before/After Slider ─── */
function BeforeAfterSlider() {
  const [value, setValue] = useState(50)

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl"
      style={{ aspectRatio: '16/7', cursor: 'col-resize', userSelect: 'none' }}
    >
      {/* After: Vector Art */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{ background: 'linear-gradient(135deg, #0a0a1e 0%, #0d1a3a 100%)' }}
      >
        <svg viewBox="0 0 500 220" className="w-4/5 opacity-95">
          <g fill="none" stroke="var(--neon-blue)" strokeWidth="1.5">
            <ellipse cx="250" cy="110" rx="80" ry="55" />
            <ellipse cx="250" cy="110" rx="55" ry="80" />
            <circle cx="250" cy="110" r="18" strokeWidth="2" />
            <path d="M170,110 Q210,70 250,110 Q290,150 330,110" />
            <path d="M250,30 Q290,70 250,110 Q210,150 250,190" />
            <line x1="90" y1="55" x2="155" y2="90" strokeOpacity="0.4" />
            <line x1="345" y1="90" x2="410" y2="55" strokeOpacity="0.4" />
            <line x1="90" y1="165" x2="155" y2="130" strokeOpacity="0.4" />
            <line x1="345" y1="130" x2="410" y2="165" strokeOpacity="0.4" />
            <polygon points="250,80 265,100 250,120 235,100" strokeWidth="1" />
          </g>
          <g fill="var(--gold)" opacity="0.8">
            <circle cx="250" cy="110" r="6" />
            <circle cx="210" cy="85" r="4" />
            <circle cx="290" cy="85" r="4" />
            <circle cx="210" cy="135" r="4" />
            <circle cx="290" cy="135" r="4" />
          </g>
          <g fill="var(--neon-blue)" opacity="0.25">
            <ellipse cx="250" cy="110" rx="80" ry="55" />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 16,
            padding: '4px 12px',
            background: 'rgba(0,212,255,0.15)',
            border: '1px solid rgba(0,212,255,0.4)',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--neon-blue)',
            letterSpacing: '0.08em',
          }}
        >
          VECTOR ART
        </div>
      </div>

      {/* Before: Embroidery */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          clipPath: `inset(0 ${100 - value}% 0 0)`,
          background: 'linear-gradient(135deg, #1a0820 0%, #2e0d38 100%)',
        }}
      >
        <svg viewBox="0 0 500 220" className="w-4/5 opacity-95">
          <g fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round">
            {Array.from({ length: 7 }).map((_, i) => (
              <ellipse
                key={i}
                cx="250"
                cy="110"
                rx={28 + i * 14}
                ry={20 + i * 10}
                strokeDasharray="5 3"
                strokeOpacity={0.95 - i * 0.1}
              />
            ))}
            <circle cx="250" cy="110" r="10" fill="rgba(255,215,0,0.3)" strokeWidth="2.5" />
          </g>
          <g stroke="var(--gold)" fill="none" strokeWidth="1.8" strokeLinecap="round">
            <line x1="145" y1="65" x2="158" y2="78" />
            <line x1="158" y1="65" x2="145" y2="78" />
            <line x1="342" y1="65" x2="355" y2="78" />
            <line x1="355" y1="65" x2="342" y2="78" />
            <line x1="145" y1="142" x2="158" y2="155" />
            <line x1="158" y1="142" x2="145" y2="155" />
            <line x1="342" y1="142" x2="355" y2="155" />
            <line x1="355" y1="142" x2="342" y2="155" />
          </g>
          <g stroke="#ff6bdd" fill="none" strokeWidth="1.5" strokeLinecap="round">
            <path d="M200,85 Q217,68 234,85 Q251,102 234,119 Q217,136 200,119 Q183,102 200,85Z" strokeDasharray="3 2.5" />
            <path d="M266,85 Q283,68 300,85 Q317,102 300,119 Q283,136 266,119 Q249,102 266,85Z" strokeDasharray="3 2.5" />
          </g>
          <g stroke="rgba(0,212,255,0.6)" fill="none" strokeWidth="1" strokeLinecap="round">
            <path d="M170,110 Q200,85 230,110 Q260,135 290,110 Q320,85 330,110" strokeDasharray="2 4" />
          </g>
        </svg>
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 16,
            padding: '4px 12px',
            background: 'rgba(255,215,0,0.15)',
            border: '1px solid rgba(255,215,0,0.4)',
            borderRadius: 9999,
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--gold)',
            letterSpacing: '0.08em',
          }}
        >
          EMBROIDERY DESIGN
        </div>
      </div>

      {/* Slider line */}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${value}%`, width: 2, background: 'white', zIndex: 10, pointerEvents: 'none' }}>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 14,
            color: '#111',
            fontWeight: 900,
            boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
          }}
        >
          ⇔
        </div>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(e) => setValue(Number(e.target.value))}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: 'col-resize',
          zIndex: 20,
          margin: 0,
        }}
      />

      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          padding: '4px 10px',
          background: 'rgba(0,0,0,0.6)',
          borderRadius: 4,
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'white',
        }}
      >
        BEFORE
      </div>
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          padding: '4px 10px',
          background: 'rgba(0,0,0,0.6)',
          borderRadius: 4,
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'white',
        }}
      >
        AFTER
      </div>
    </div>
  )
}

/* ─── Service Card ─── */
function ServiceCard({
  icon,
  title,
  description,
  price,
  features,
  highlighted,
}: {
  icon: string
  title: string
  description: string
  price: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={`card-dark rounded-2xl p-6 flex flex-col ${highlighted ? 'gradient-border' : ''}`}
      style={highlighted ? { borderColor: 'transparent' } : {}}
    >
      <div style={{ fontSize: 40, marginBottom: 16 }}>{icon}</div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }}>{title}</h3>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: 16 }}>
        {description}
      </p>
      <div style={{ flex: 1 }}>
        <ul className="flex flex-col gap-2" style={{ marginBottom: 20 }}>
          {features.map((f) => (
            <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.85rem', color: '#c0c0d8' }}>
              <span style={{ color: 'var(--neon-blue)', flexShrink: 0, marginTop: 1 }}>✓</span>
              {f}
            </li>
          ))}
        </ul>
      </div>
      <div
        style={{
          padding: '0.75rem 1rem',
          background: highlighted ? 'rgba(255,215,0,0.08)' : 'rgba(0,212,255,0.05)',
          border: `1px solid ${highlighted ? 'rgba(255,215,0,0.2)' : 'rgba(0,212,255,0.15)'}`,
          borderRadius: '0.5rem',
          marginBottom: 16,
        }}
      >
        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>Starting from</div>
        <div style={{ fontSize: '1.4rem', fontWeight: 900, color: highlighted ? 'var(--gold)' : 'var(--neon-blue)' }}>
          {price}
        </div>
      </div>
      <Link to="/orders/new" className={highlighted ? 'btn-gold' : 'btn-outline'} style={{ textAlign: 'center', justifyContent: 'center', display: 'flex' }}>
        Order Now →
      </Link>
    </div>
  )
}

/* ─── Portfolio Item ─── */
function PortfolioItem({
  title,
  category,
  bgFrom,
  bgTo,
  accent,
  delay = 0,
}: {
  title: string
  category: string
  bgFrom: string
  bgTo: string
  accent: string
  delay?: number
}) {
  return (
    <div
      className="portfolio-item reveal"
      style={{ aspectRatio: '4/3', animationDelay: `${delay}ms` }}
    >
      <div
        className="portfolio-item-inner w-full h-full flex flex-col items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${bgFrom} 0%, ${bgTo} 100%)` }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>🪡</div>
        <div style={{ fontWeight: 700, color: accent, fontSize: '0.9rem' }}>{title}</div>
        <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginTop: 4 }}>{category}</div>
      </div>
    </div>
  )
}

/* ─── FAQ Item ─── */
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      style={{
        border: `1px solid ${open ? 'rgba(0,212,255,0.3)' : 'var(--border-subtle)'}`,
        borderRadius: '0.75rem',
        overflow: 'hidden',
        transition: 'border-color 0.2s',
        background: open ? 'rgba(0,212,255,0.03)' : 'var(--bg-card)',
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.1rem 1.25rem',
          background: 'none',
          border: 'none',
          color: '#e0e0f0',
          cursor: 'pointer',
          textAlign: 'left',
          gap: 16,
        }}
      >
        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{q}</span>
        <ChevronDown
          size={18}
          style={{
            color: 'var(--neon-blue)',
            transform: open ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.3s',
            flexShrink: 0,
          }}
        />
      </button>
      {open && (
        <div
          style={{
            padding: '0 1.25rem 1.1rem',
            color: 'var(--text-muted)',
            fontSize: '0.88rem',
            lineHeight: 1.7,
          }}
        >
          {a}
        </div>
      )}
    </div>
  )
}

/* ─── Testimonial ─── */
function TestimonialCard({
  name,
  role,
  text,
  rating,
}: {
  name: string
  role: string
  text: string
  rating: number
}) {
  return (
    <div className="card-dark rounded-2xl p-6">
      <div style={{ display: 'flex', gap: 4, marginBottom: 16 }}>
        {Array.from({ length: rating }).map((_, i) => (
          <Star key={i} size={16} fill="var(--gold)" color="var(--gold)" />
        ))}
      </div>
      <p style={{ color: '#c8c8e0', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: 20 }}>"{text}"</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--neon-blue), var(--gold))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 16,
            fontWeight: 900,
            color: '#000',
            flexShrink: 0,
          }}
        >
          {name[0]}
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{name}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{role}</div>
        </div>
      </div>
    </div>
  )
}

/* ─── Main Page ─── */
function Home() {
  useScrollReveal()

  return (
    <div style={{ background: 'var(--bg-primary)' }}>
      {/* ══ HERO ══ */}
      <section
        className="relative overflow-hidden bg-grid"
        style={{ minHeight: '92vh', display: 'flex', alignItems: 'center' }}
      >
        {/* Animated embroidery SVG background */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.18 }}>
          <svg
            viewBox="0 0 1400 700"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            preserveAspectRatio="xMidYMid slice"
          >
            {/* Embroidery hoop */}
            <circle cx="1150" cy="350" r="240" fill="none" stroke="#ffd700" strokeWidth="4"
              className="thread-path" style={{ strokeDasharray: 1510, strokeDashoffset: 1510, animationDuration: '4s' }} />
            <circle cx="1150" cy="350" r="215" fill="none" stroke="#ffd700" strokeWidth="1.5"
              strokeDasharray="8 6"
              className="thread-path" style={{ strokeDasharray: 1350, strokeDashoffset: 1350, animationDuration: '4.5s', animationDelay: '0.3s' }} />

            {/* Thread patterns */}
            <path d="M0,200 Q200,100 400,200 Q600,300 800,200 Q1000,100 1200,200"
              className="thread-path" stroke="#00d4ff" strokeWidth="1.5"
              style={{ strokeDasharray: 1400, strokeDashoffset: 1400, animationDuration: '3s' }} />
            <path d="M0,350 Q250,250 500,350 Q750,450 1000,350 Q1200,270 1400,350"
              className="thread-path" stroke="#00d4ff" strokeWidth="1"
              style={{ strokeDasharray: 1600, strokeDashoffset: 1600, animationDuration: '3.5s', animationDelay: '0.5s' }} />
            <path d="M0,500 Q200,400 400,500 Q600,600 800,500 Q1000,400 1200,500"
              className="thread-path" stroke="#ffd700" strokeWidth="1"
              style={{ strokeDasharray: 1400, strokeDashoffset: 1400, animationDuration: '4s', animationDelay: '1s' }} />

            {/* Cross stitches */}
            {[100, 250, 400, 600, 750, 900].map((x) =>
              [120, 300, 480, 580].map((y) => (
                <g key={`${x}-${y}`} stroke="#00d4ff" strokeWidth="1.5" opacity="0.4">
                  <line x1={x - 6} y1={y - 6} x2={x + 6} y2={y + 6} />
                  <line x1={x + 6} y1={y - 6} x2={x - 6} y2={y + 6} />
                </g>
              ))
            )}

            {/* Diamond patterns inside hoop */}
            <g stroke="#ffd700" fill="none" strokeWidth="1.5" opacity="0.8">
              <polygon points="1150,160 1240,350 1150,540 1060,350"
                className="thread-path" style={{ strokeDasharray: 760, strokeDashoffset: 760, animationDuration: '3s', animationDelay: '1.5s' }} />
              <polygon points="1150,250 1210,350 1150,450 1090,350"
                className="thread-path" style={{ strokeDasharray: 470, strokeDashoffset: 470, animationDuration: '2.5s', animationDelay: '2s' }} />
              <circle cx="1150" cy="350" r="30" fill="rgba(255,215,0,0.15)"
                className="thread-path" style={{ strokeDasharray: 188, strokeDashoffset: 188, animationDuration: '2s', animationDelay: '2.5s' }} />
            </g>
          </svg>
        </div>

        {/* Needle animation */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            right: '8%',
            opacity: 0.25,
          }}
          className="needle-animate"
        >
          <svg width="60" height="160" viewBox="0 0 60 160">
            <rect x="27" y="0" width="6" height="100" rx="3" fill="#e0e0f0" />
            <path d="M27,100 L30,155 L33,100Z" fill="#e0e0f0" />
            <circle cx="30" cy="18" r="8" fill="none" stroke="#00d4ff" strokeWidth="2" />
          </svg>
        </div>

        {/* Radial glow */}
        <div
          style={{
            position: 'absolute',
            top: '30%',
            left: '25%',
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(0,212,255,0.07) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-3xl">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 16px',
                background: 'rgba(0,212,255,0.08)',
                border: '1px solid rgba(0,212,255,0.25)',
                borderRadius: 9999,
                fontSize: '0.8rem',
                fontWeight: 700,
                color: 'var(--neon-blue)',
                marginBottom: 24,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              <span style={{ animation: 'glowPulse 2s ease-in-out infinite', display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--neon-blue)' }} />
              Professional Embroidery Digitizing Service
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 6vw, 5rem)',
                fontWeight: 900,
                lineHeight: 1.1,
                marginBottom: 24,
                letterSpacing: '-0.02em',
              }}
            >
              Turn Any Design Into{' '}
              <span className="text-shimmer">Stitch-Ready</span>
              {' '}Perfection
            </h1>

            <p
              style={{
                fontSize: '1.1rem',
                color: '#9090b0',
                lineHeight: 1.7,
                marginBottom: 36,
                maxWidth: 520,
              }}
            >
              Professional embroidery digitizing, vector tracing, logo digitizing &amp; custom patches.
              24-hour turnaround. Unlimited revisions. Used by 500+ businesses worldwide.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link to="/orders/new" className="btn-gold" style={{ gap: 10 }}>
                <Upload size={18} />
                Upload Your Design
              </Link>
              <a href="#pricing" className="btn-outline">
                <FileText size={18} />
                Get a Quote
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6 mt-10" style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {[
                { icon: '⚡', text: '24hr Turnaround' },
                { icon: '🔄', text: 'Unlimited Revisions' },
                { icon: '🔒', text: 'Secure & Confidential' },
                { icon: '✅', text: '99% Satisfaction Rate' },
              ].map((b) => (
                <div key={b.text} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{b.icon}</span>
                  <span style={{ fontWeight: 500 }}>{b.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══ STATS ══ */}
      <section className="py-20 px-4" style={{ borderTop: '1px solid rgba(0,212,255,0.1)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <AnimatedCounter target={15000} suffix="+" label="Orders Completed" delay={0} />
            <AnimatedCounter target={500} suffix="+" label="Happy Clients" delay={200} />
            <AnimatedCounter target={99} suffix="%" label="Satisfaction Rate" delay={400} />
            <AnimatedCounter target={24} suffix="hr" label="Avg. Turnaround" delay={600} />
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ SERVICES ══ */}
      <section id="services" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p
              style={{
                color: 'var(--neon-blue)',
                fontWeight: 700,
                fontSize: '0.8rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                marginBottom: 12,
              }}
            >
              What We Do
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 16 }}>
              Professional Digitizing <span className="text-shimmer">Services</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: 500, margin: '0 auto', lineHeight: 1.7 }}>
              High-quality digitizing and vector art services with fast turnaround and expert craftsmanship.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="reveal" style={{ transitionDelay: '0ms' }}>
              <ServiceCard
                icon="🪡"
                title="Embroidery Digitizing"
                description="Convert any artwork, logo, or photo into high-quality embroidery files (DST, PES, JEF, EXP, VP3 and more)."
                price="$10/1k stitches"
                features={['All embroidery formats', 'DST, PES, JEF, EXP', 'Clean paths & jumps', 'Color sequence included']}
              />
            </div>
            <div className="reveal" style={{ transitionDelay: '100ms' }}>
              <ServiceCard
                icon="✏️"
                title="Vector Tracing"
                description="Transform raster images into clean, scalable vector art files ready for any size or print media."
                price="$15/design"
                features={['AI, EPS, SVG, PDF output', 'Fully scalable', 'Clean anchor points', 'Pantone color matching']}
              />
            </div>
            <div className="reveal" style={{ transitionDelay: '200ms' }}>
              <ServiceCard
                icon="🎨"
                title="Logo Digitizing"
                description="Professional logo digitizing optimized for embroidery machines with precise stitch placement and density."
                price="$25/logo"
                features={['Company logo speciality', 'Left chest & large back', 'Cap & hat digitizing', 'Any fabric type']}
                highlighted
              />
            </div>
            <div className="reveal" style={{ transitionDelay: '300ms' }}>
              <ServiceCard
                icon="🏅"
                title="Custom Patches"
                description="Design-ready digitized files for iron-on, sew-on, velcro, and embroidered custom patches."
                price="$30/patch"
                features={['Merrowed border option', 'Iron-on & sew-on', 'Police & military style', 'Team & club patches']}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ PORTFOLIO ══ */}
      <section id="portfolio" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p style={{ color: 'var(--neon-blue)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              Our Work
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 16 }}>
              Before &amp; <span className="text-shimmer">After Gallery</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: 440, margin: '0 auto', lineHeight: 1.7 }}>
              Drag the slider to compare original designs with our digitized output.
            </p>
          </div>

          <div className="reveal mb-12">
            <BeforeAfterSlider />
          </div>

          {/* Portfolio grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <PortfolioItem title="Corporate Logo" category="Embroidery Digitizing" bgFrom="#0a1a2e" bgTo="#0d2a4e" accent="var(--neon-blue)" delay={0} />
            <PortfolioItem title="Sports Team" category="Custom Patches" bgFrom="#1a0a1e" bgTo="#2e0d38" accent="var(--gold)" delay={100} />
            <PortfolioItem title="Brand Identity" category="Vector Tracing" bgFrom="#0a2010" bgTo="#0d3a1a" accent="#00e060" delay={200} />
            <PortfolioItem title="Cap Embroidery" category="Logo Digitizing" bgFrom="#1a1a0a" bgTo="#2e280d" accent="var(--gold)" delay={300} />
            <PortfolioItem title="Jacket Back" category="Embroidery Digitizing" bgFrom="#0a1a1a" bgTo="#0d2e2e" accent="var(--neon-blue)" delay={400} />
            <PortfolioItem title="Military Patch" category="Custom Patches" bgFrom="#1a0a0a" bgTo="#2e0d0d" accent="#ff6060" delay={500} />
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ HOW IT WORKS ══ */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p style={{ color: 'var(--neon-blue)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              Simple Process
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900 }}>
              How It <span className="text-shimmer">Works</span>
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', icon: <Upload size={28} />, title: 'Upload Design', desc: 'Upload your logo or artwork in any format — PNG, JPG, AI, EPS, PDF, or SVG.' },
              { step: '02', icon: <FileText size={28} />, title: 'Get Your Quote', desc: 'Receive instant pricing based on stitch count, complexity, and service type.' },
              { step: '03', icon: <CheckCircle size={28} />, title: 'Secure Payment', desc: 'Pay securely via Stripe or PayPal with full invoice and receipt.' },
              { step: '04', icon: <Zap size={28} />, title: 'Receive Files', desc: 'Download your embroidery files within 24 hours. Unlimited free revisions.' },
            ].map(({ step, icon, title, desc }, i) => (
              <div key={step} className="card-dark rounded-2xl p-6 reveal" style={{ transitionDelay: `${i * 100}ms` }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(0,212,255,0.15), rgba(255,215,0,0.08))',
                    border: '1px solid rgba(0,212,255,0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--neon-blue)',
                    marginBottom: 16,
                  }}
                >
                  {icon}
                </div>
                <div
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    color: 'var(--gold)',
                    letterSpacing: '0.1em',
                    marginBottom: 8,
                  }}
                >
                  STEP {step}
                </div>
                <h3 style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 10 }}>{title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ PRICING ══ */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p style={{ color: 'var(--neon-blue)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              Transparent Pricing
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900, marginBottom: 16 }}>
              Simple, <span className="text-shimmer">Affordable</span> Plans
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: 440, margin: '0 auto', lineHeight: 1.7 }}>
              No hidden fees. Pay per design or choose a monthly bundle and save up to 40%.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'Pay Per Design',
                price: 'From $10',
                sub: 'per design',
                desc: 'Perfect for one-time orders with no commitment.',
                features: ['Embroidery & vector services', '24–48hr delivery', 'All file formats', 'Unlimited revisions', 'Email support'],
                cta: 'Place Order',
                highlighted: false,
              },
              {
                name: 'Business Bundle',
                price: '$99',
                sub: '/month',
                desc: 'Best for growing businesses with regular orders.',
                features: ['10 designs per month', 'Priority processing (4hr)', 'All file formats', 'Unlimited revisions', 'Priority chat support', 'Bulk discount applies'],
                cta: 'Get Started',
                highlighted: true,
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                sub: 'pricing',
                desc: 'For high-volume studios and apparel companies.',
                features: ['Unlimited orders', 'Dedicated digitizer', '2hr turnaround SLA', 'API access', 'White-label option', 'Dedicated account manager'],
                cta: 'Contact Us',
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`reveal rounded-2xl p-6 flex flex-col ${plan.highlighted ? 'gradient-border' : 'card-dark'}`}
                style={plan.highlighted ? { background: 'var(--bg-card)' } : {}}
              >
                {plan.highlighted && (
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '3px 12px',
                      background: 'var(--gold)',
                      color: '#000',
                      borderRadius: 9999,
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      marginBottom: 12,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                    }}
                  >
                    Most Popular
                  </div>
                )}
                <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: 8 }}>{plan.name}</h3>
                <div style={{ marginBottom: 4 }}>
                  <span style={{ fontSize: '2.2rem', fontWeight: 900, color: plan.highlighted ? 'var(--gold)' : 'var(--neon-blue)' }}>
                    {plan.price}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginLeft: 4 }}>{plan.sub}</span>
                </div>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 20, lineHeight: 1.6 }}>{plan.desc}</p>
                <ul style={{ flex: 1, marginBottom: 24 }} className="flex flex-col gap-2">
                  {plan.features.map((f) => (
                    <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: '0.85rem', color: '#c0c0d8' }}>
                      <span style={{ color: plan.highlighted ? 'var(--gold)' : 'var(--neon-blue)', flexShrink: 0 }}>✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/orders/new"
                  className={plan.highlighted ? 'btn-gold' : 'btn-outline'}
                  style={{ textAlign: 'center', justifyContent: 'center', display: 'flex' }}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ TESTIMONIALS ══ */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p style={{ color: 'var(--neon-blue)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              Client Reviews
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900 }}>
              Trusted by <span className="text-shimmer">500+ Businesses</span>
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="reveal" style={{ transitionDelay: '0ms' }}>
              <TestimonialCard
                name="Sarah Johnson"
                role="Apparel Brand Owner"
                text="StitchPro transformed our logo into a stunning embroidery file overnight. The quality exceeded our expectations and the team was incredibly responsive."
                rating={5}
              />
            </div>
            <div className="reveal" style={{ transitionDelay: '150ms' }}>
              <TestimonialCard
                name="Marcus Chen"
                role="Sports Team Manager"
                text="We needed 30 custom patch designs for our tournament. StitchPro delivered all of them within 24 hours. The stitching detail was absolutely perfect."
                rating={5}
              />
            </div>
            <div className="reveal" style={{ transitionDelay: '300ms' }}>
              <TestimonialCard
                name="Emma Rodriguez"
                role="Corporate Merchandise Manager"
                text="The vector tracing service saved us hundreds of hours. Clean, scalable files that work perfectly at any size. Our go-to digitizing partner now."
                rating={5}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ FAQ ══ */}
      <section id="faq" className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-14 reveal">
            <p style={{ color: 'var(--neon-blue)', fontWeight: 700, fontSize: '0.8rem', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12 }}>
              FAQ
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', fontWeight: 900 }}>
              Common <span className="text-shimmer">Questions</span>
            </h2>
          </div>
          <div className="flex flex-col gap-3 reveal">
            <FaqItem
              q="What file formats do you accept and deliver?"
              a="We accept PNG, JPG, AI, EPS, PDF, SVG, CDR and most common image formats. We deliver DST, PES, JEF, EXP, VP3, XXX, HUS for embroidery and AI, EPS, SVG, PDF for vector art."
            />
            <FaqItem
              q="How fast is your turnaround time?"
              a="Standard orders are completed within 24–48 hours. Business Bundle subscribers receive 4-hour priority processing. Rush orders available for same-day completion."
            />
            <FaqItem
              q="How many revisions are included?"
              a="All orders come with unlimited free revisions until you are 100% satisfied with the output. We stand behind our quality guarantee."
            />
            <FaqItem
              q="What embroidery machines are your files compatible with?"
              a="Our files are compatible with Brother, Janome, Bernina, Husqvarna Viking, Tajima, Barudan, SWF, ZSK, and all major embroidery machine brands."
            />
            <FaqItem
              q="Is my artwork kept confidential?"
              a="Absolutely. All uploaded files and designs are kept strictly confidential. We never share or use client artwork without explicit permission. Files are securely deleted after project completion."
            />
            <FaqItem
              q="Do you offer refunds?"
              a="Yes. If you are not satisfied after revisions, we offer a full refund within 7 days of order completion. Our goal is 100% customer satisfaction."
            />
          </div>
        </div>
      </section>

      <div className="section-divider mx-4" />

      {/* ══ CTA ══ */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center reveal">
          <div style={{ fontSize: 56, marginBottom: 20 }}>🪡</div>
          <h2
            style={{
              fontSize: 'clamp(1.8rem, 5vw, 3.2rem)',
              fontWeight: 900,
              marginBottom: 20,
              lineHeight: 1.2,
            }}
          >
            Ready to <span className="text-shimmer">Transform</span> Your Designs?
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: 36, maxWidth: 480, margin: '0 auto 36px' }}>
            Join 500+ businesses who trust StitchPro for professional embroidery digitizing. Upload your first design today.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/orders/new" className="btn-gold" style={{ gap: 10 }}>
              <Upload size={18} />
              Upload Your Design
            </Link>
            <Link to="/login" className="btn-outline">
              Create Free Account →
            </Link>
          </div>
          <div
            style={{
              display: 'flex',
              gap: 32,
              justifyContent: 'center',
              marginTop: 32,
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <span>🔒 SSL Encrypted</span>
            <span>💳 Stripe & PayPal</span>
            <span>📧 24/7 Support</span>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══ */}
      <footer
        style={{
          borderTop: '1px solid var(--border-subtle)',
          background: 'var(--bg-secondary)',
          padding: '3rem 1rem 2rem',
        }}
      >
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: 12 }}>
                <span className="text-shimmer">StitchPro</span>
              </div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 1.7 }}>
                Professional embroidery digitizing and vector art services. Fast, accurate, and affordable.
              </p>
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#e0e0f0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Services
              </div>
              {['Embroidery Digitizing', 'Vector Tracing', 'Logo Digitizing', 'Custom Patches'].map((s) => (
                <div key={s} style={{ marginBottom: 6 }}>
                  <Link to="/orders/new" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem', transition: 'color 0.2s' }}>
                    {s}
                  </Link>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#e0e0f0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Account
              </div>
              {[
                { label: 'Client Portal', to: '/dashboard' },
                { label: 'Place Order', to: '/orders/new' },
                { label: 'Login / Sign Up', to: '/login' },
              ].map((l) => (
                <div key={l.label} style={{ marginBottom: 6 }}>
                  <Link to={l.to} style={{ color: 'var(--text-muted)', textDecoration: 'none', fontSize: '0.85rem' }}>
                    {l.label}
                  </Link>
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#e0e0f0', marginBottom: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Contact
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: 2 }}>
                <div>📧 support@stitchpro.com</div>
                <div>💬 Live Chat (bottom right)</div>
                <div>⏰ 24/7 Support</div>
              </div>
            </div>
          </div>
          <div
            style={{
              paddingTop: 24,
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <span>&copy; 2026 StitchPro. All rights reserved.</span>
            <div style={{ display: 'flex', gap: 20 }}>
              <span style={{ cursor: 'pointer' }}>Privacy Policy</span>
              <span style={{ cursor: 'pointer' }}>Terms of Service</span>
              <span style={{ cursor: 'pointer' }}>Refund Policy</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ── Live Chat Button ── */}
      <div
        style={{
          position: 'fixed',
          bottom: 28,
          right: 28,
          zIndex: 200,
        }}
      >
        <button
          onClick={() => alert('Live chat coming soon! Email us at support@stitchpro.com')}
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--neon-blue), #0066aa)',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            boxShadow: '0 0 20px rgba(0,212,255,0.4), 0 4px 12px rgba(0,0,0,0.3)',
            animation: 'pulseSlow 3s ease-in-out infinite',
          }}
          title="Live Chat Support"
        >
          💬
        </button>
      </div>
    </div>
  )
}
