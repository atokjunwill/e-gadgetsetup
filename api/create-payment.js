import { createClient } from '@supabase/supabase-js'

// Server-side client with the SECRET key. Never import this file from React code.
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } }
)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '')
  if (
    !siteUrl ||
    !process.env.PAYMONGO_SECRET_KEY ||
    !process.env.SUPABASE_SECRET_KEY
  ) {
    console.error('Missing environment variables for payments')
    return res.status(500).json({ error: 'Online payment is not set up yet.' })
  }

  // 1. Who is calling? (the browser sends the customer's login token)
  const token = (req.headers.authorization ?? '').replace(/^Bearer\s+/i, '')
  if (!token) {
    return res.status(401).json({ error: 'Please log in again.' })
  }
  const { data: userData, error: userError } = await supabase.auth.getUser(token)
  if (userError || !userData?.user) {
    return res.status(401).json({ error: 'Please log in again.' })
  }

  // 2. Load THIS customer's order from the database.
  //    Prices are never taken from the browser.
  const orderId = req.body?.orderId
  if (typeof orderId !== 'string') {
    return res.status(400).json({ error: 'Missing order.' })
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, number, items, total, status, payment_status, customer')
    .eq('id', orderId)
    .eq('user_id', userData.user.id)
    .maybeSingle()

  if (orderError || !order) {
    return res.status(404).json({ error: 'Order not found.' })
  }
  if (order.customer?.payment !== 'Online') {
    return res.status(400).json({ error: 'This order is not an online-payment order.' })
  }
  if (order.status === 'cancelled') {
    return res.status(400).json({ error: 'This order was cancelled.' })
  }
  if (order.payment_status === 'paid') {
    return res.status(400).json({ error: 'This order is already paid.' })
  }

  // 3. Build the line items (PayMongo wants centavos)
  const lineItems = order.items.map((item) => ({
    name: item.name,
    amount: Math.round(item.price * 100),
    currency: 'PHP',
    quantity: item.qty,
  }))
  const sum = lineItems.reduce((s, i) => s + i.amount * i.quantity, 0)
  if (sum !== order.total * 100) {
    console.error('Order total mismatch', order.number)
    return res.status(500).json({ error: 'Order total does not match. Please contact us.' })
  }

  // 4. Ask PayMongo for a hosted checkout page
  const auth = Buffer.from(`${process.env.PAYMONGO_SECRET_KEY}:`).toString('base64')

  let response
  try {
    response = await fetch('https://api.paymongo.com/v2/checkout_sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${auth}`,
      },
      body: JSON.stringify({
        data: {
          attributes: {
            line_items: lineItems,
            payment_method_types: ['card', 'gcash', 'qrph'],
            success_url: `${siteUrl}/order-success?order=${encodeURIComponent(order.number)}`,
            cancel_url: `${siteUrl}/orders`,
            reference_number: order.number,
            send_email_receipt: true,
            metadata: { order_id: order.id },
          },
        },
      }),
    })
  } catch (err) {
    console.error('PayMongo request failed', err)
    return res.status(502).json({ error: 'Could not reach the payment service.' })
  }

  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    console.error('PayMongo error', JSON.stringify(result))
    return res.status(502).json({
      error: result?.errors?.[0]?.detail ?? 'Could not start the payment.',
    })
  }

  const checkoutUrl =
    result?.data?.attributes?.checkout_url ?? result?.checkout_url
  const sessionId = result?.data?.id ?? result?.id

  if (!checkoutUrl) {
    console.error('No checkout_url in response', JSON.stringify(result))
    return res.status(502).json({ error: 'Could not start the payment.' })
  }

  // Remember the session (useful when you look up a payment later)
  await supabase
    .from('orders')
    .update({ paymongo_session_id: sessionId })
    .eq('id', order.id)

  return res.status(200).json({ url: checkoutUrl })
}