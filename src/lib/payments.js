import { supabase } from './supabaseClient'

// Asks the server for a PayMongo payment page for one of the customer's orders
export async function startPayment(orderId) {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  if (!session) return { error: 'Please log in again.' }

  try {
    const response = await fetch('/api/create-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ orderId }),
    })
    const result = await response.json().catch(() => ({}))

    if (!response.ok || !result.url) {
      return { error: result.error ?? 'Could not start the payment.' }
    }
    return { url: result.url }
  } catch {
    return { error: 'Could not reach the payment service.' }
  }
}