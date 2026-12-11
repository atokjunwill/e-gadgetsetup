import { createContext, useContext, useState, useEffect } from 'react'
import { products } from '../data/products'

const StoreContext = createContext(null)

function loadSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => loadSaved('cart'))
  const [wishlist, setWishlist] = useState(() => loadSaved('wishlist'))
  const [orders, setOrders] = useState(() => loadSaved('orders'))

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders))
  }, [orders])

  // Add a product (default 1), never going above its stock
  const addToCart = (product, qty = 1) => {
    const max = product.stock ?? Infinity
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, qty: Math.min(item.qty + qty, max) }
            : item
        )
      }
      return [...prev, { ...product, qty: Math.min(qty, max) }]
    })
  }

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  // Change quantity by +1 / -1, capped at stock, removed when it reaches 0
  const updateQty = (id, delta) => {
    const max = products.find((p) => p.id === id)?.stock ?? Infinity
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, qty: Math.min(item.qty + delta, max) }
            : item
        )
        .filter((item) => item.qty > 0)
    )
  }

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => setCart([])

  // Save a placed order (newest first)
  const addOrder = (order) => setOrders((prev) => [order, ...prev])

  const isWishlisted = (id) => wishlist.includes(id)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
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
        clearCart,
        cartTotal,
        addOrder,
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