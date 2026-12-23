import { useState, useEffect } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { CircleCheck, Clock } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

// Shown after coming back from PayMongo: /order-success?order=EGS-XXXXXX
function PaymentReturn({ number }) {
  const { user, authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [missing, setMissing] = useState(false)
  const [tries, setTries] = useState(0)

  useEffect(() => {
    if (!user) return
    let active = true
    let timer

    supabase
      .from('orders')
      .select('number, total, payment_status, status, items')
      .eq('number', number)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return
        if (!data) {
          setMissing(true)
          return
        }
        setOrder(data)
        // The webhook can take a few seconds, so check again for ~30 seconds
        if (data.payment_status !== 'paid' && tries < 10) {
          timer = setTimeout(() => setTries((t) => t + 1), 3000)
        }
      })

    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [user, number, tries])

  if (authLoading) return <p className="text-muted">Loading...</p>

  if (!user || missing) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <p className="text-muted">We could not find that order. Please log in and check My orders.</p>
        <Link
          to="/orders"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          My orders
        </Link>
      </div>
    )
  }

  if (!order) return <p className="text-muted">Checking your payment...</p>

  const paid = order.payment_status === 'paid'

  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 text-center shadow-sm">
      {paid ? (
        <>
          <CircleCheck className="mx-auto text-cyan" size={56} />
          <h1 className="mt-4 font-heading text-3xl font-bold">
            Payment <span className="text-cyan">received!</span>
          </h1>
          <p className="mt-2 text-muted">
            Order no. <span className="font-semibold text-navy">{order.number}</span> ·
            ₱{order.total.toLocaleString()}
          </p>
          <p className="mt-1 text-sm text-muted">
            This is a demo store, so no real money was taken.
          </p>
        </>
      ) : (
        <>
          <Clock className="mx-auto text-muted" size={56} />
          <h1 className="mt-4 font-heading text-2xl font-bold">
            {tries < 10 ? 'Confirming your payment...' : 'Payment not confirmed yet'}
          </h1>
          <p className="mt-2 text-muted">
            Order no. <span className="font-semibold text-navy">{order.number}</span>
          </p>
          <p className="mt-2 text-sm text-muted">
            {tries < 10
              ? 'This usually takes a few seconds. Please keep this page open.'
              : 'If you paid, it can take a little longer. Check My orders in a minute. If you did not finish paying, you can use "Pay now" there.'}
          </p>
        </>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/orders"
          className="rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          My orders
        </Link>
        <Link
          to="/"
          className="rounded-full border border-navy/20 px-6 py-3 font-semibold hover:bg-cool"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}

export default function OrderSuccess() {
  usePageTitle('Order Placed')
  const [params] = useSearchParams()
  const number = params.get('order')
  const order = useLocation().state?.order

  if (number) return <PaymentReturn number={number} />

  // Someone opened /order-success directly, with no order
  if (!order) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <p className="text-muted">No recent order found.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Go home
        </Link>
      </div>
    )
  }

  // Cash on Delivery
  return (
    <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
      <div className="text-center">
        <CircleCheck className="mx-auto text-cyan" size={56} />
        <h1 className="mt-4 font-heading text-3xl font-bold">
          Order <span className="text-cyan">Placed!</span>
        </h1>
        <p className="mt-2 text-muted">
          Order no. <span className="font-semibold text-navy">{order.number}</span>
          {' '}· {order.date}
        </p>
        <p className="mt-1 text-sm text-muted">
          This is a demo store, so no payment was taken.
        </p>
      </div>

      <div className="mt-6 rounded-lg bg-cool p-4 text-sm">
        <p><span className="font-semibold">Name:</span> {order.customer.name}</p>
        <p><span className="font-semibold">Phone:</span> {order.customer.phone}</p>
        <p><span className="font-semibold">Address:</span> {order.customer.address}</p>
        <p><span className="font-semibold">Payment:</span> Cash on Delivery</p>
      </div>

      <ul className="mt-6 space-y-2 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-2">
            <span>{item.name} × {item.qty}</span>
            <span>₱{(item.price * item.qty).toLocaleString()}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between border-t border-navy/10 pt-4 text-lg font-semibold">
        <span>Total</span>
        <span>₱{order.total.toLocaleString()}</span>
      </div>

      <div className="mt-8 text-center">
        <Link
          to="/"
          className="inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  )
}