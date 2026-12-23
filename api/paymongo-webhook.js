import crypto from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
)

// We need the exact bytes PayMongo sent, so do not let the platform parse the body
export const config = { api: { bodyParser: false } }

async function readRawBody(req) {
  const chunks = []
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

// Header looks like: t=1496734173,te=<test signature>,li=<live signature>
function signatureIsValid(rawBody, header) {
  if (!header || !process.env.PAYMONGO_WEBHOOK_SECRET) return false

  const parts = Object.fromEntries(
    header.split(',').map((piece) => {
      const i = piece.indexOf('=')
      return [piece.slice(0, i).trim(), piece.slice(i + 1).trim()]
    })
  )
  const provided = process.env.PAYMONGO_MODE === 'live' ? parts.li : parts.te
  if (!parts.t || !provided) return false

  const expected = crypto
    .createHmac('sha256', process.env.PAYMONGO_WEBHOOK_SECRET)
    .update(`${parts.t}.${rawBody}`)
    .digest('hex')

  const a = Buffer.from(expected)
  const b = Buffer.from(provided)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).end()
  }

  const rawBody = await readRawBody(req)

  // 1. Is this really from PayMongo?
  if (!signatureIsValid(rawBody, req.headers['paymongo-signature'])) {
    return res.status(401).json({ error: 'Invalid signature' })
  }

  let payload
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return res.status(400).json({ error: 'Bad JSON' })
  }

  // PayMongo's examples show two envelope shapes, so read both
  const root = payload?.data ?? {}
  const event = root.attributes ?? root
  const eventType = event.type
  const session = event.data
  const expectedLive = process.env.PAYMONGO_MODE === 'live'

  // Always answer 2xx for events we do not handle, so PayMongo does not retry them
  if (eventType !== 'checkout_session.payment.paid') {
    return res.status(200).json({ received: true })
  }
  if (Boolean(event.livemode) !== expectedLive) {
    return res.status(200).json({ received: true })
  }

  const reference = session?.attributes?.reference_number
  const payment = (session?.attributes?.payments ?? []).find(
    (p) => p?.attributes?.status === 'paid'
  )
  if (!reference || !payment) {
    return res.status(200).json({ received: true })
  }

  // 2. Find the order and check the amount
  const { data: order, error } = await supabase
    .from('orders')
    .select('id, total, payment_status')
    .eq('number', reference)
    .maybeSingle()

  if (error) {
    console.error('Order lookup failed', error.message)
    return res.status(500).json({ error: 'Lookup failed' }) // PayMongo will retry
  }
  if (!order) {
    console.error('Payment for unknown order', reference)
    return res.status(200).json({ received: true })
  }
  if (order.payment_status === 'paid') {
    return res.status(200).json({ received: true }) // duplicate delivery
  }
  if (payment.attributes.amount < order.total * 100) {
    console.error('Paid amount too low for', reference)
    return res.status(200).json({ received: true })
  }

  // 3. Mark it paid (and confirm it if it was still pending)
  const { error: updateError } = await supabase
    .from('orders')
    .update({ payment_status: 'paid', paid_at: new Date().toISOString() })
    .eq('id', order.id)

  if (updateError) {
    console.error('Could not mark order paid', updateError.message)
    return res.status(500).json({ error: 'Update failed' }) // PayMongo will retry
  }

  await supabase
    .from('orders')
    .update({ status: 'confirmed' })
    .eq('id', order.id)
    .eq('status', 'pending')

  return res.status(200).json({ received: true })
}