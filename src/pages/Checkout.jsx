import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'
import { useProducts } from '../context/ProductsContext'
import usePageTitle from '../hooks/usePageTitle'

const paymentOptions = [
  { value: 'COD', label: 'Cash on Delivery' },
  { value: 'GCash', label: 'GCash (demo only)' },
]

export default function Checkout() {
  usePageTitle('Checkout')
  const { cart, selectedCart, removeItems, addOrder } = useStore()
  const { user, authLoading } = useAuth()
  const { products, loading, refresh } = useProducts()
  const navigate = useNavigate()
  const location = useLocation()

  // Set by the "Buy Now" button: this product is NOT in the cart
  const buyNow = location.state?.buyNow ?? null
  const buyNowProduct = buyNow ? products.find((p) => p.id === buyNow.id) : null
  const buyNowItem =
    buyNowProduct && buyNowProduct.stock > 0
      ? { ...buyNowProduct, qty: Math.min(buyNow.qty, buyNowProduct.stock) }
      : null

  // What is being ordered right now
  const items = buyNowItem ? [buyNowItem] : selectedCart
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    payment: 'COD',
  })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [busy, setBusy] = useState(false)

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

    const orderedIds = items.map((item) => item.id)

    setBusy(true)
    const { data, error } = await supabase.rpc('place_order', {
      p_customer: form,
      p_items: items.map(({ id, qty }) => ({ id, qty })),
    })
    setBusy(false)

    if (error) {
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
    navigate('/order-success', { state: { order }, replace: true })
    // Buy Now never touched the cart, so only remove items that came from it
    if (!buyNowItem) removeItems(orderedIds)
    refresh() // stock has gone down
  }

  if (authLoading || loading) {
    return <p className="text-muted">Loading...</p>
  }

  if (!buyNowItem && cart.length === 0) {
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

  if (items.length === 0) {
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
          {buyNowItem
            ? 'After you log in, press Buy Now again to continue.'
            : 'Your cart is saved and will be waiting for you after you log in.'}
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
            {busy ? 'Placing order...' : `Place Order · ₱${total.toLocaleString()}`}
          </button>
        </form>

        {/* Summary */}
        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Your order</h2>
          {buyNowItem && (
            <p className="mt-1 text-xs text-muted">
              Buy Now: this item is not added to your cart.
            </p>
          )}
          <ul className="mt-4 space-y-2 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-2">
                <span className="text-muted">{item.name} × {item.qty}</span>
                <span>₱{(item.price * item.qty).toLocaleString()}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-navy/10 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>₱{total.toLocaleString()}</span>
          </div>
          <Link
            to={buyNowItem ? `/product/${buyNowItem.id}` : '/cart'}
            className="mt-4 block text-center text-sm text-muted underline hover:text-navy"
          >
            {buyNowItem ? 'Back to product' : 'Edit selection'}
          </Link>
        </aside>
      </div>
    </>
  )
}