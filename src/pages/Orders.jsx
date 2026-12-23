import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { startPayment } from '../lib/payments'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import usePageTitle from '../hooks/usePageTitle'

const badgeStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

function paymentBadge(order) {
  const method = order.customer?.payment
  if (method === 'Online') {
    return order.payment_status === 'paid'
      ? { text: 'Paid', style: 'bg-green-100 text-green-800' }
      : { text: 'Awaiting payment', style: 'bg-yellow-100 text-yellow-800' }
  }
  return {
    text: method === 'COD' ? 'Cash on delivery' : method ?? '',
    style: 'bg-gray-100 text-gray-700',
  }
}

export default function Orders() {
  usePageTitle('My Orders')
  const { user, authLoading } = useAuth()
  const { refresh: refreshProducts } = useProducts()
  const location = useLocation()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice ?? '')
  const [busyId, setBusyId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!user) return
    let active = true

    supabase
      .from('orders')
      .select('id, number, customer, items, total, status, payment_status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (!active) return
        if (err) {
          setError(err.message)
        } else {
          setOrders(data)
          setError('')
        }
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user, reloadKey])

  const payNow = async (order) => {
    setBusyId(order.id)
    setNotice('')
    const result = await startPayment(order.id)
    if (result.url) {
      window.location.assign(result.url)
      return
    }
    setBusyId(null)
    setNotice(result.error)
  }

  const cancelOrder = async (order) => {
    if (!window.confirm(`Cancel order ${order.number}?`)) return
    setBusyId(order.id)
    setNotice('')
    const { error: err } = await supabase.rpc('cancel_my_order', {
      p_order_id: order.id,
    })
    setBusyId(null)
    if (err) {
      setNotice(err.message)
      return
    }
    refreshProducts() // the stock came back
    setReloadKey((k) => k + 1)
  }

  if (authLoading) return <p className="text-muted">Loading...</p>

  if (!user) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">Log in to see your orders</h1>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Log in
        </Link>
      </div>
    )
  }

  if (loading) return <p className="text-muted">Loading...</p>

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">
          My <span className="text-cyan">Orders</span>
        </h1>
        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          className="text-sm font-medium text-muted underline hover:text-navy"
        >
          Refresh
        </button>
      </div>

      {notice && (
        <p className="mb-4 rounded-lg bg-yellow-50 p-3 text-sm text-yellow-800">
          {notice}
        </p>
      )}
      {error && <p className="mb-4 text-sm text-red-500">{error}</p>}

      {orders.length === 0 ? (
        <div className="rounded-2xl bg-white p-12 text-center">
          <h2 className="font-heading text-2xl font-bold">No orders yet</h2>
          <p className="mt-2 text-muted">Your placed orders will show up here.</p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
          >
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const pay = paymentBadge(order)
            const canCancel =
              order.status === 'pending' && order.payment_status === 'unpaid'
            const canPay =
              canCancel && order.customer?.payment === 'Online'

            return (
              <div key={order.id} className="rounded-xl bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-heading font-semibold">{order.number}</p>
                  <div className="flex gap-2">
                    {order.status !== 'cancelled' && (
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pay.style}`}>
                        {pay.text}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeStyles[order.status]}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-muted">
                  {new Date(order.created_at).toLocaleString('en-PH')}
                </p>

                <ul className="mt-3 space-y-1 text-sm">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-2">
                      <span className="text-muted">{item.name} × {item.qty}</span>
                      <span>₱{(item.price * item.qty).toLocaleString()}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex justify-between border-t border-navy/10 pt-3 font-semibold">
                  <span>Total</span>
                  <span>₱{order.total.toLocaleString()}</span>
                </div>

                {canCancel && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {canPay && (
                      <button
                        type="button"
                        onClick={() => payNow(order)}
                        disabled={busyId === order.id}
                        className="rounded-lg bg-cyan px-5 py-2 text-sm font-semibold text-navy hover:brightness-110 disabled:opacity-60"
                      >
                        {busyId === order.id ? 'Please wait...' : 'Pay now'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => cancelOrder(order)}
                      disabled={busyId === order.id}
                      className="rounded-lg border border-navy/20 px-5 py-2 text-sm font-semibold hover:bg-cool disabled:opacity-60"
                    >
                      Cancel order
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}