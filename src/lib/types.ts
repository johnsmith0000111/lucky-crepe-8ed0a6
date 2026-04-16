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
