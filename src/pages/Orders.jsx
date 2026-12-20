import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import usePageTitle from '../hooks/usePageTitle'

const badgeStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
}

export default function Orders() {
  usePageTitle('My Orders')
  const { orders } = useStore()
  const { user } = useAuth()

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">No orders yet</h1>
        <p className="mt-2 text-muted">
          {user
            ? 'Your placed orders will show up here.'
            : 'Log in to see your orders.'}
        </p>
        <Link
          to={user ? '/' : '/login'}
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          {user ? 'Start shopping' : 'Log in'}
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="mb-6 font-heading text-3xl font-bold">
        My <span className="text-cyan">Orders</span>
      </h1>
      <div className="space-y-4">
        {orders.map((order) => {
          const status = order.status ?? 'pending'
          return (
            <div key={order.number} className="rounded-xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-heading font-semibold">{order.number}</p>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${badgeStyles[status]}`}
                >
                  {status}
                </span>
              </div>
              <p className="text-sm text-muted">{order.date}</p>

              <ul className="mt-3 space-y-1 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <span className="text-muted">{item.name} × {item.qty}</span>
                    <span>₱{(item.price * item.qty).toLocaleString()}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-navy/10 pt-3 font-semibold">
                <span>Total ({order.customer.payment})</span>
                <span>₱{order.total.toLocaleString()}</span>
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}