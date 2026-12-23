import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import usePageTitle from '../../hooks/usePageTitle'

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']

export default function AdminOrders() {
  usePageTitle('Admin: Orders')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    supabase
      .from('orders')
      .select('id, number, customer, items, total, status, payment_status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (!active) return
        if (err) setError(err.message)
        else setOrders(data)
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const changeStatus = async (id, status) => {
    setError('')
    const { data, error: err } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select('id')

    if (err || !data?.length) {
      setError(err?.message ?? 'Not allowed to change this order.')
      return
    }
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)))
  }

  if (loading) return <p className="text-muted">Loading...</p>

  return (
    <>
      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {orders.length === 0 ? (
        <p className="rounded-xl bg-white p-8 text-center text-muted">
          No orders yet.
        </p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o.id} className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-heading font-semibold">{o.number}</p>
                  <p className="text-xs text-muted">
                    {new Date(o.created_at).toLocaleString('en-PH')}
                  </p>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => changeStatus(o.id, e.target.value)}
                  aria-label={`Status of order ${o.number}`}
                  className="rounded-lg border border-navy/20 bg-white px-3 py-2 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="mt-3 rounded-lg bg-cool p-3 text-sm">
                <p><span className="font-semibold">Name:</span> {o.customer.name}</p>
                <p><span className="font-semibold">Phone:</span> {o.customer.phone}</p>
                <p><span className="font-semibold">Address:</span> {o.customer.address}</p>
                <p><span className="font-semibold">Payment:</span> {o.customer.payment} {o.customer.payment === 'Online' && ` · ${o.payment_status}`}</p>
              </div>

              <ul className="mt-3 space-y-1 text-sm">
                {o.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <span className="text-muted">{item.name} × {item.qty}</span>
                    <span>₱{(item.price * item.qty).toLocaleString()}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex justify-between border-t border-navy/10 pt-3 font-semibold">
                <span>Total</span>
                <span>₱{o.total.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}