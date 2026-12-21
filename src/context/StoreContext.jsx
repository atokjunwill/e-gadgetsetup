import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useProducts } from './ProductsContext'
import { useAuth } from './AuthContext'

const StoreContext = createContext(null)

function loadSaved(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

// Run a database call and log any error
async function run(query) {
  const { error } = await query
  if (error) console.error('Supabase error:', error.message)
}

export function StoreProvider({ children }) {
  const { products } = useProducts()
  const { user } = useAuth()
  const userId = user?.id ?? null

  // The cart is saved as [{ id, qty }] only
  const [cartRaw, setCartRaw] = useState(() =>
    loadSaved('cart').map((item) => ({ id: item.id, qty: item.qty }))
  )
  const [wishlist, setWishlist] = useState(() => loadSaved('wishlist'))
  const [orders, setOrders] = useState(() => loadSaved('orders'))
  // Ids the shopper UNCHECKED in the cart (everything else counts as selected)
  const [deselected, setDeselected] = useState(() => loadSaved('cart-deselected'))

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartRaw))
  }, [cartRaw])

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders))
  }, [orders])

  useEffect(() => {
    localStorage.setItem('cart-deselected', JSON.stringify(deselected))
  }, [deselected])

  // When someone logs in: load their saved data and merge the guest cart and wishlist
  useEffect(() => {
    if (!userId) return
    let active = true

    async function syncFromDatabase() {
      const [w, c, o] = await Promise.all([
        supabase.from('wishlist_items').select('product_id'),
        supabase.from('cart_items').select('product_id, qty'),
        supabase
          .from('orders')
          .select('number, customer, items, total, status, created_at')
          .order('created_at', { ascending: false }),
      ])
      if (!active || w.error || c.error || o.error) return

      // Wishlist: everything saved + everything added as a guest
      const wishIds = [
        ...new Set([...w.data.map((r) => r.product_id), ...loadSaved('wishlist')]),
      ]

      // Cart: for the same product, the larger quantity wins
      const cartMap = new Map(c.data.map((r) => [r.product_id, r.qty]))
      for (const item of loadSaved('cart')) {
        cartMap.set(item.id, Math.max(cartMap.get(item.id) ?? 0, item.qty))
      }
      const mergedCart = [...cartMap].map(([id, qty]) => ({ id, qty }))

      setWishlist(wishIds)
      setCartRaw(mergedCart)
      setOrders(
        o.data.map((r) => ({
          number: r.number,
          date: new Date(r.created_at).toLocaleString('en-PH'),
          customer: r.customer,
          items: r.items,
          total: r.total,
          status: r.status,
        }))
      )

      // Save the merged guest data to the database
      if (wishIds.length) {
        await run(
          supabase
            .from('wishlist_items')
            .upsert(wishIds.map((id) => ({ user_id: userId, product_id: id })))
        )
      }
      if (mergedCart.length) {
        await run(
          supabase.from('cart_items').upsert(
            mergedCart.map((r) => ({
              user_id: userId,
              product_id: r.id,
              qty: r.qty,
            }))
          )
        )
      }
    }

    syncFromDatabase()
    return () => {
      active = false
    }
  }, [userId])

  // Cart with full product details, built from the products in the database
  const cart = cartRaw
    .map((row) => {
      const product = products.find((p) => p.id === row.id)
      return product ? { ...product, qty: row.qty } : null
    })
    .filter(Boolean)

  // Only the checked items (these are what checkout uses)
  const selectedCart = cart.filter((item) => !deselected.includes(item.id))
  const selectedCount = selectedCart.reduce((sum, item) => sum + item.qty, 0)
  const selectedTotal = selectedCart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  )

  const isSelected = (id) => !deselected.includes(id)

  const toggleSelect = (id) => {
    setDeselected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  // true = check everything, false = uncheck everything
  const setAllSelected = (select) => {
    setDeselected(select ? [] : cartRaw.map((r) => r.id))
  }

  // Remove several products at once (used after an order is placed)
  const removeItems = (ids) => {
    setCartRaw((prev) => prev.filter((r) => !ids.includes(r.id)))
    setDeselected((prev) => prev.filter((x) => !ids.includes(x)))
    if (userId && ids.length) {
      run(
        supabase
          .from('cart_items')
          .delete()
          .eq('user_id', userId)
          .in('product_id', ids)
      )
    }
  }

  const removeFromCart = (id) => removeItems([id])

  // Add a product (default 1), never going above its stock
  const addToCart = (product, qty = 1) => {
    const max = product.stock ?? Infinity
    const existing = cartRaw.find((r) => r.id === product.id)
    const newQty = Math.min((existing?.qty ?? 0) + qty, max)
    if (newQty < 1) return

    setCartRaw((prev) =>
      prev.some((r) => r.id === product.id)
        ? prev.map((r) => (r.id === product.id ? { ...r, qty: newQty } : r))
        : [...prev, { id: product.id, qty: newQty }]
    )
    if (userId) {
      run(
        supabase
          .from('cart_items')
          .upsert({ user_id: userId, product_id: product.id, qty: newQty })
      )
    }
  }

  // Buy now: set this product's quantity, select ONLY it, then checkout
  const buyNow = (product, qty = 1) => {
    const max = product.stock ?? Infinity
    const newQty = Math.min(qty, max)
    if (newQty < 1) return

    setCartRaw((prev) =>
      prev.some((r) => r.id === product.id)
        ? prev.map((r) => (r.id === product.id ? { ...r, qty: newQty } : r))
        : [...prev, { id: product.id, qty: newQty }]
    )
    // Untick everything else, so checkout only has this product
    setDeselected(cartRaw.map((r) => r.id).filter((id) => id !== product.id))

    if (userId) {
      run(
        supabase
          .from('cart_items')
          .upsert({ user_id: userId, product_id: product.id, qty: newQty })
      )
    }
  }

  // Change quantity by +1 / -1, capped at stock, removed when it reaches 0
  const updateQty = (id, delta) => {
    const row = cartRaw.find((r) => r.id === id)
    if (!row) return
    const max = products.find((p) => p.id === id)?.stock ?? Infinity
    const newQty = Math.min(row.qty + delta, max)

    if (newQty < 1) {
      removeItems([id])
      return
    }
    setCartRaw((prev) =>
      prev.map((r) => (r.id === id ? { ...r, qty: newQty } : r))
    )
    if (userId) {
      run(
        supabase
          .from('cart_items')
          .upsert({ user_id: userId, product_id: id, qty: newQty })
      )
    }
  }

  const clearCart = () => {
    setCartRaw([])
    setDeselected([])
    if (userId) {
      run(supabase.from('cart_items').delete().eq('user_id', userId))
    }
  }

  const toggleWishlist = (id) => {
    const adding = !wishlist.includes(id)
    setWishlist((prev) =>
      adding ? [...prev, id] : prev.filter((x) => x !== id)
    )
    if (userId) {
      run(
        adding
          ? supabase
              .from('wishlist_items')
              .upsert({ user_id: userId, product_id: id })
          : supabase
              .from('wishlist_items')
              .delete()
              .eq('user_id', userId)
              .eq('product_id', id)
      )
    }
  }

  // The order is already saved by the place_order function,
  // so this only updates the list on screen (newest first)
  const addOrder = (order) => {
    setOrders((prev) => [order, ...prev])
  }

  // Used on log out so the next person on this device starts clean.
  // This only clears the browser copy, never the database.
  const clearLocalData = () => {
    setCartRaw([])
    setWishlist([])
    setOrders([])
    setDeselected([])
  }

  const isWishlisted = (id) => wishlist.includes(id)
  const cartCount = cart.length
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
  

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        orders,
        addToCart,
        toggleWishlist,
        isWishlisted,
        cartCount,
        updateQty,
        removeFromCart,
        removeItems,
        clearCart,
        cartTotal,
        addOrder,
        clearLocalData,
        selectedCart,
        selectedCount,
        selectedTotal,
        isSelected,
        toggleSelect,
        setAllSelected,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  return useContext(StoreContext)
}