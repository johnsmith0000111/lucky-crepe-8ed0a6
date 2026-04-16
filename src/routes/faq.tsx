import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export const Route = createFileRoute('/faq')({
  component: FAQ,
})

const faqs = [
  {
    question: 'What file formats do you accept for digitizing?',
    answer:
      'We accept virtually all image formats: PNG, JPG, JPEG, BMP, GIF, TIFF, AI, EPS, PDF, SVG, CDR, PSD, and more. The higher the resolution of your original file, the better the output quality.',
  },
  {
    question: 'What embroidery file formats do you deliver?',
    answer:
      'We deliver DST, PES, JEF, EXP, VP3, XXX, HUS, SEW, VIP, EMB, and more. We support all major embroidery machine brands including Brother, Janome, Bernina, Husqvarna Viking, Tajima, Barudan, SWF, and ZSK.',
  },
  {
    question: 'How long does digitizing take?',
    answer:
      'Standard orders are completed within 24–48 hours. Business Bundle subscribers receive priority 4-hour processing. Rush orders for same-day delivery are available for an additional fee. We work 24/7 to meet your deadlines.',
  },
  {
    question: 'How is pricing calculated for embroidery digitizing?',
    answer:
      'Pricing is based on stitch count at $10 per 1,000 stitches with a $25 minimum. Complex designs, 3D puff, or specialty techniques may incur additional charges. Get an instant quote by uploading your design through our client portal.',
  },
  {
    question: 'Do you offer revisions if I am not satisfied?',
    answer:
      'Yes! All orders include unlimited free revisions until you are completely satisfied. If you need color changes, size adjustments, or design modifications, simply submit a revision request through your client dashboard.',
  },
  {
    question: 'Is my artwork safe and confidential?',
    answer:
      'Absolutely. We take your intellectual property seriously. All uploaded files are stored with AES-256 encryption. We never share, sell, or reuse client artwork. Files are securely deleted from our servers after 90 days unless you request otherwise.',
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'We accept all major credit cards (Visa, Mastercard, American Express, Discover) and PayPal through our secure Stripe-powered checkout. All transactions are SSL encrypted. Invoices are auto-generated and downloadable from your dashboard.',
  },
  {
    question: 'Can you digitize for caps, hats, and 3D puff embroidery?',
    answer:
      'Yes! We specialize in cap and hat digitizing, which requires special techniques for flat embroidery, structured caps, and trucker hats. We also offer 3D puff embroidery digitizing for a raised, dimensional effect.',
  },
]

function FAQ() {
  return (
    <div className="min-h-screen py-20 px-4" style={{ background: 'var(--bg-primary)' }}>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-14">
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
            Help Center
          </p>
          <h1 className="text-shimmer" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', fontWeight: 900, marginBottom: 16 }}>
            Frequently Asked Questions
          </h1>
          <p style={{ color: 'var(--text-muted)', lineHeight: 1.7, maxWidth: 440, margin: '0 auto' }}>
            Everything you need to know about our embroidery digitizing services. Can't find your answer?{' '}
            <a href="mailto:support@stitchpro.com" style={{ color: 'var(--neon-blue)', textDecoration: 'none' }}>
              Contact us
            </a>
            .
          </p>
        </div>

        <div className="flex flex-col gap-3 mb-16">
          {faqs.map((faq, i) => (
            <Accordion key={i} question={faq.question} answer={faq.answer} />
          ))}
        </div>

        <div
          className="gradient-border rounded-2xl p-8 text-center"
          style={{ background: 'var(--bg-card)' }}
        >
          <div style={{ fontSize: 40, marginBottom: 16 }}>🪡</div>
          <h2 style={{ fontWeight: 800, fontSize: '1.3rem', marginBottom: 12 }}>
            Still have questions?
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 24, fontSize: '0.9rem' }}>
            Our team is available 24/7 to help with any questions about our services.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="mailto:support@stitchpro.com" className="btn-neon">
              📧 Email Support
            </a>
            <Link to="/orders/new" className="btn-gold">
              🚀 Place Order Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Accordion({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false)

  return (
    <div
      style={{
        border: `1px solid ${open ? 'rgba(0,212,255,0.3)' : 'var(--border-subtle)'}`,
        borderRadius: '0.75rem',
        overflow: 'hidden',
        transition: 'border-color 0.2s, background 0.2s',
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
        <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>{question}</span>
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
          {answer}
        </div>
      )}
    </div>
  )
}
