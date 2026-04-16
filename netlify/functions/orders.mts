import { getStore } from '@netlify/blobs'
import { getUser } from '@netlify/identity'
import type { Config } from '@netlify/functions'

export interface Order {
  id: string
  userId: string
  userEmail: string
  userName: string
  serviceType: 'embroidery_digitizing' | 'vector_tracing' | 'logo_digitizing' | 'custom_patches'
  status: 'pending' | 'in_progress' | 'completed' | 'delivered'
  fileName: string
  fileSize: number
  width?: number
  height?: number
  colors?: number
  stitchCount?: number
  fabricType?: string
  notes?: string
  price: number
  paymentStatus: 'unpaid' | 'paid'
  paymentIntentId?: string
  createdAt: string
  updatedAt: string
  estimatedDelivery?: string
  timeline: Array<{
    status: string
    timestamp: string
    note: string
  }>
}

const PRICES: Record<string, number> = {
  embroidery_digitizing: 35,
  vector_tracing: 25,
  logo_digitizing: 45,
  custom_patches: 40,
}

function calcPrice(serviceType: string, stitchCount?: number): number {
  if (serviceType === 'embroidery_digitizing' && stitchCount) {
    return Math.max(25, Math.ceil(stitchCount / 1000) * 10)
  }
  return PRICES[serviceType] ?? 35
}

async function getUserFromRequest(req: Request): Promise<ReturnType<typeof getUser> extends Promise<infer T> ? T : never> {
  const user = await getUser(req as Parameters<typeof getUser>[0])
  return user as Awaited<ReturnType<typeof getUser>>
}

export default async (req: Request, context: { params: Record<string, string> }) => {
  const url = new URL(req.url)
  const method = req.method.toUpperCase()

  // Authenticate
  let user: Awaited<ReturnType<typeof getUser>>
  try {
    user = await getUser(req as Parameters<typeof getUser>[0])
  } catch {
    user = null
  }

  const store = getStore({ name: 'orders', consistency: 'strong' })
  const orderId = context.params.id

  // ── GET /api/orders ── list user orders (or all for admin)
  if (method === 'GET' && !orderId) {
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const isAdmin = user.roles?.includes('admin')
    const { blobs } = await store.list({ prefix: isAdmin ? 'order:' : `order:${user.id}:` })

    const orders: Order[] = []
    for (const blob of blobs) {
      const o = await store.get(blob.key, { type: 'json' }) as Order | null
      if (o) orders.push(o)
    }

    orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return Response.json(orders)
  }

  // ── GET /api/orders/:id ── single order
  if (method === 'GET' && orderId) {
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const key = `order:${user.roles?.includes('admin') ? '' : user.id + ':'}${orderId}`
    // Try both user-scoped and any key with orderId
    let order: Order | null = null
    if (user.roles?.includes('admin')) {
      // Admin can get any order — scan by orderId suffix
      const { blobs } = await store.list({ prefix: 'order:' })
      for (const blob of blobs) {
        if (blob.key.endsWith(`:${orderId}`) || blob.key === `order:${orderId}`) {
          order = await store.get(blob.key, { type: 'json' }) as Order | null
          break
        }
      }
    } else {
      order = await store.get(`order:${user.id}:${orderId}`, { type: 'json' }) as Order | null
    }

    if (!order) return Response.json({ error: 'Not found' }, { status: 404 })
    return Response.json(order)
  }

  // ── POST /api/orders ── create order
  if (method === 'POST' && !orderId) {
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json()
    const { serviceType, fileName, fileSize, width, height, colors, stitchCount, fabricType, notes } = body

    if (!serviceType || !fileName) {
      return Response.json({ error: 'serviceType and fileName are required' }, { status: 400 })
    }

    const id = crypto.randomUUID()
    const now = new Date().toISOString()
    const deliveryDate = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

    const order: Order = {
      id,
      userId: user.id,
      userEmail: user.email,
      userName: user.name || user.email,
      serviceType,
      status: 'pending',
      fileName,
      fileSize: fileSize ?? 0,
      width,
      height,
      colors,
      stitchCount,
      fabricType,
      notes,
      price: calcPrice(serviceType, stitchCount),
      paymentStatus: 'unpaid',
      createdAt: now,
      updatedAt: now,
      estimatedDelivery: deliveryDate,
      timeline: [{ status: 'pending', timestamp: now, note: 'Order received and queued for processing.' }],
    }

    await store.setJSON(`order:${user.id}:${id}`, order)
    return Response.json(order, { status: 201 })
  }

  // ── PATCH /api/orders/:id ── update status (admin only)
  if (method === 'PATCH' && orderId) {
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })

    const isAdmin = user.roles?.includes('admin')
    const body = await req.json()

    // Users can only update notes on their own pending orders
    // Find order
    let order: Order | null = null
    let orderKey = ''

    if (isAdmin) {
      const { blobs } = await store.list({ prefix: 'order:' })
      for (const blob of blobs) {
        if (blob.key.endsWith(`:${orderId}`)) {
          order = await store.get(blob.key, { type: 'json' }) as Order | null
          orderKey = blob.key
          break
        }
      }
    } else {
      orderKey = `order:${user.id}:${orderId}`
      order = await store.get(orderKey, { type: 'json' }) as Order | null
    }

    if (!order) return Response.json({ error: 'Not found' }, { status: 404 })

    const now = new Date().toISOString()

    if (isAdmin && body.status) {
      const noteMap: Record<string, string> = {
        in_progress: 'Your design is being digitized by our team.',
        completed: 'Digitizing complete! Final files are being prepared.',
        delivered: 'Files delivered! Check your email for the download link.',
      }
      order.status = body.status
      order.timeline.push({
        status: body.status,
        timestamp: now,
        note: body.note || noteMap[body.status] || `Status updated to ${body.status}.`,
      })
    }

    if (body.paymentStatus) order.paymentStatus = body.paymentStatus
    if (body.paymentIntentId) order.paymentIntentId = body.paymentIntentId
    if (isAdmin && body.price !== undefined) order.price = body.price

    order.updatedAt = now
    await store.setJSON(orderKey, order)
    return Response.json(order)
  }

  // ── DELETE /api/orders/:id ── admin only
  if (method === 'DELETE' && orderId) {
    if (!user?.roles?.includes('admin')) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }
    const { blobs } = await store.list({ prefix: 'order:' })
    for (const blob of blobs) {
      if (blob.key.endsWith(`:${orderId}`)) {
        await store.delete(blob.key)
        return Response.json({ success: true })
      }
    }
    return Response.json({ error: 'Not found' }, { status: 404 })
  }

  return Response.json({ error: 'Method not allowed' }, { status: 405 })
}

export const config: Config = {
  path: ['/api/orders', '/api/orders/:id'],
}
