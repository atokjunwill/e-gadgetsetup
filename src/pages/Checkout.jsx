import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { startPayment } from '../lib/payments'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import usePageTitle from '../hooks/usePageTitle'

const paymentOptions = [
  { value: 'COD', label: 'Cash on Delivery' },
  { value: 'Online', label: 'Pay online (GCash, cards, QR Ph)' },
]

export default function Checkout() {
  usePageTitle('Checkout')
  const { cart, selectedCart, selectedTotal, removeItems, addOrder } = useStore()
  const { user, authLoading } = useAuth()
  const { refresh } = useProducts()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    payment: 'COD',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)
  const [redirecting, setRedirecting] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const validate = () => {
    const found = {}
    if (form.name.trim().length < 2) {
      found.name = 'Please enter your full name.'
    }
    if (!/^(09|\+639)\d{9}$/.test(form.phone.replace(/[\s-]/g, ''))) {
      found.phone = 'Enter a valid mobile number, e.g. 09123456789.'
    }
    if (form.address.trim().length < 10) {
      found.address = 'Please enter your complete address.'
    }
    return found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitError('')

    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    const orderedIds = selectedCart.map((item) => item.id)

    setBusy(true)
    const { data, error } = await supabase.rpc('place_order', {
      p_customer: form,
      p_items: selectedCart.map(({ id, qty }) => ({ id, qty })),
    })

    if (error) {
      setBusy(false)
      setSubmitError(error.message)
      refresh() // show the latest stock
      return
    }

    const order = {
      number: data.number,
      date: new Date(data.created_at).toLocaleString('en-PH'),
      customer: form,
      items: data.items,
      total: data.total,
      status: 'pending',
    }

    addOrder(order)
    refresh() // stock has gone down

    if (form.payment === 'Online') {
      // Show a message instead of the "no items selected" page while we wait
      setRedirecting(true)
      // The order exists now, so the ordered items leave the cart
      removeItems(orderedIds)

      const result = await startPayment(data.id)
      if (result.url) {
        window.location.assign(result.url)
        return
      }

      setBusy(false)
      navigate('/orders', {
        state: {
          notice: `Order ${data.number} was saved, but the payment could not start. ${result.error} You can try again with "Pay now".`,
        },
      })
      return
    }

    removeItems(orderedIds) // only the items that were ordered leave the cart
    setBusy(false)
    navigate('/order-success', { state: { order } })
  }

  if (redirecting) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">Taking you to payment...</h1>
        <p className="mt-2 text-muted">Please do not close this page.</p>
      </div>
    )
  }

  if (authLoading) {
    return <p className="text-muted">Loading...</p>
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">Nothing to check out</h1>
        <p className="mt-2 text-muted">Your cart is empty.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Browse products
        </Link>
      </div>
    )
  }

  if (selectedCart.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">No items selected</h1>
        <p className="mt-2 text-muted">
          Go back to your cart and tick the items you want to buy.
        </p>
        <Link
          to="/cart"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Back to cart
        </Link>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">Log in to check out</h1>
        <p className="mt-2 text-muted">
          Your cart is saved and will be waiting for you after you log in.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Log in or sign up
        </Link>
      </div>
    )
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-navy/20 px-3 py-2 outline-none focus:border-cyan'

  return (
    <>
      <h1 className="mb-6 font-heading text-3xl font-bold">
        <span className="text-cyan">Checkout</span>
      </h1>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl bg-white p-6 shadow-sm lg:col-span-2"
        >
          <h2 className="font-heading text-xl font-bold">Delivery details</h2>

          <div>
            <label htmlFor="name" className="text-sm font-medium">Full name</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={inputClass}
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="phone" className="text-sm font-medium">Mobile number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              placeholder="09123456789"
              className={inputClass}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="address" className="text-sm font-medium">Complete address</label>
            <textarea
              id="address"
              name="address"
              rows={3}
              value={form.address}
              onChange={handleChange}
              placeholder="House no., street, barangay, city, province"
              className={inputClass}
            />
            {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
          </div>

          <fieldset>
            <legend className="text-sm font-medium">Payment method</legend>
            <div className="mt-2 space-y-2">
              {paymentOptions.map(({ value, label }) => (
                <label key={value} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={form.payment === value}
                    onChange={handleChange}
                  />
                  {label}
                </label>
              ))}
            </div>
            {form.payment === 'Online' && (
              <p className="mt-2 text-xs text-muted">
                You will be taken to a secure PayMongo page to pay. This is a test
                store, so use PayMongo's test payment details only.
              </p>
            )}
          </fieldset>

          {submitError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {submitError}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-cyan py-3 font-semibold text-navy hover:brightness-110 disabled:opacity-60"
          >
            {busy
              ? 'Placing order...'
              : form.payment === 'Online'
                ? `Place Order & Pay · ₱${selectedTotal.toLocaleString()}`
                : `Place Order · ₱${selectedTotal.toLocaleString()}`}
          </button>
        </form>

        {/* Summary (selected items only) */}
        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Your order</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {selectedCart.map((item) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span className="text-muted">{item.name} × {item.qty}</span>
                <span>₱{(item.price * item.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-navy/10 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>₱{selectedTotal.toLocaleString()}</span>
          </div>
          <Link
            to="/cart"
            className="mt-4 block text-center text-sm text-muted underline hover:text-navy"
          >
            Edit selection
          </Link>
        </aside>
      </div>
    </>
  )
}