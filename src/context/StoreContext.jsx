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

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('wishlist', JSON.stringify(wishlist))
  }, [wishlist])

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

  const isWishlisted = (id) => wishlist.includes(id)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        toggleWishlist,
        isWishlisted,
        cartCount,
        updateQty,
        removeFromCart,
        clearCart,
        cartTotal,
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