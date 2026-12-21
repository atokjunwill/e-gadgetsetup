import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import usePageTitle from '../hooks/usePageTitle'

export default function Cart() {
  usePageTitle('Cart')
  const {
    cart,
    updateQty,
    removeFromCart,
    clearCart,
    selectedCart,
    selectedCount,
    selectedTotal,
    isSelected,
    toggleSelect,
    setAllSelected,
  } = useStore()

  const handleClear = () => {
    if (window.confirm('Are you sure you want to remove all items from your cart?')) {
      clearCart()
    }
  }

  const handleRemove = (item) => {
    if (window.confirm(`Are you sure you want to remove "${item.name}" from your cart?`)) {
      removeFromCart(item.id)
    }
  }

  // At quantity 1, minus means removing the product, so ask first
  const handleMinus = (item) => {
    if (item.qty === 1) {
      handleRemove(item)
    } else {
      updateQty(item.id, -1)
    }
  }

  if (cart.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <h1 className="font-heading text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Add a gadget to get started.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110"
        >
          Browse products
        </Link>
      </div>
    )
  }

  const allSelected = selectedCart.length === cart.length
  const someSelected = selectedCart.length > 0 && !allSelected

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-3xl font-bold">
          Your <span className="text-cyan">Cart</span>
        </h1>
        <button
          type="button"
          onClick={handleClear}
          className="text-sm font-medium text-muted underline hover:text-red-500"
        >
          Clear cart
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {/* Select all */}
          <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <input
              type="checkbox"
              checked={allSelected}
              ref={(el) => {
                if (el) el.indeterminate = someSelected
              }}
              onChange={(e) => setAllSelected(e.target.checked)}
              className="h-5 w-5 cursor-pointer accent-cyan"
            />
            <span className="font-medium">
              Select all ({selectedCart.length} of {cart.length} products)
            </span>
          </label>

          {cart.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 rounded-xl bg-white p-4 shadow-sm"
            >
              <input
                type="checkbox"
                checked={isSelected(item.id)}
                onChange={() => toggleSelect(item.id)}
                aria-label={`Select ${item.name}`}
                className="h-5 w-5 shrink-0 cursor-pointer accent-cyan"
              />

              <img
                src={item.image || '/images/placeholder.jpg'}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/placeholder.jpg'
                }}
                className="h-20 w-20 shrink-0 rounded-lg bg-cool object-cover"
              />

              <div className="flex-1">
                <Link
                  to={`/product/${item.id}`}
                  className="font-heading font-medium hover:text-cyan"
                >
                  {item.name}
                </Link>
                <p className="text-sm text-muted">
                  ₱{item.price.toLocaleString()} each
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMinus(item)}
                    aria-label="Decrease quantity"
                    className="rounded-full border border-navy/20 p-1 hover:bg-cool"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center font-medium">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, 1)}
                    disabled={item.qty >= item.stock}
                    aria-label="Increase quantity"
                    className="rounded-full border border-navy/20 p-1 hover:bg-cool disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                {item.qty >= item.stock && (
                  <p className="mt-1 text-xs text-red-500">
                    Max stock reached ({item.stock})
                  </p>
                )}
              </div>

              <div className="text-right">
                <p className="font-semibold">
                  ₱{(item.price * item.qty).toLocaleString()}
                </p>
                <button
                  type="button"
                  onClick={() => handleRemove(item)}
                  aria-label="Remove item"
                  className="mt-2 text-muted hover:text-red-500"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary (selected items only) */}
        <aside className="h-fit rounded-xl bg-white p-6 shadow-sm">
          <h2 className="font-heading text-xl font-bold">Order Summary</h2>
          <div className="mt-4 flex justify-between text-muted">
            <span>
              Subtotal ({selectedCount} {selectedCount === 1 ? 'item' : 'items'})
            </span>
            <span>₱{selectedTotal.toLocaleString()}</span>
          </div>
          <div className="mt-2 flex justify-between text-muted">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-navy/10 pt-4 text-lg font-semibold">
            <span>Total</span>
            <span>₱{selectedTotal.toLocaleString()}</span>
          </div>

          {selectedCart.length > 0 ? (
            <Link
              to="/checkout"
              className="mt-6 block w-full rounded-lg bg-cyan py-3 text-center font-semibold text-navy hover:brightness-110"
            >
              Checkout ({selectedCount})
            </Link>
          ) : (
            <>
              <button
                type="button"
                disabled
                className="mt-6 block w-full cursor-not-allowed rounded-lg bg-gray-300 py-3 text-center font-semibold text-gray-500"
              >
                Checkout
              </button>
              <p className="mt-2 text-center text-xs text-muted">
                Select at least one item to check out.
              </p>
            </>
          )}
        </aside>
      </div>
    </>
  )
}