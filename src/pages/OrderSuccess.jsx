import { Link, useLocation } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import usePageTitle from '../hooks/usePageTitle'

export default function OrderSuccess() {
  usePageTitle('Order Placed')
  const order = useLocation().state?.order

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
        <p><span className="font-semibold">Payment:</span> {order.customer.payment}</p>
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