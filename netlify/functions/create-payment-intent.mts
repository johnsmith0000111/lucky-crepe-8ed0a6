import type { Config } from '@netlify/functions'
import Stripe from 'stripe'

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  }

  const stripeKey = Netlify.env.get('STRIPE_SECRET_KEY')
  if (!stripeKey) {
    return Response.json({ error: 'Stripe not configured' }, { status: 503 })
  }

  const stripe = new Stripe(stripeKey)
  const { amount, orderId, userEmail } = await req.json()

  if (!amount || !orderId) {
    return Response.json({ error: 'amount and orderId are required' }, { status: 400 })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // cents
      currency: 'usd',
      metadata: { orderId, userEmail: userEmail ?? '' },
      automatic_payment_methods: { enabled: true },
    })

    return Response.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Payment setup failed'
    return Response.json({ error: message }, { status: 500 })
  }
}

export const config: Config = {
  path: '/api/create-payment-intent',
}
