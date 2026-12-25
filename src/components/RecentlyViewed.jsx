import { useState } from 'react'
import ProductRow from './ProductRow'
import { useProducts } from '../context/ProductsContext'
import { useAuth } from '../context/AuthContext'
import { recentKey } from '../lib/recent'

function RecentRow({ storageKey }) {
  const { products } = useProducts()
  const [ids] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) ?? []
    } catch {
      return []
    }
  })

  const recent = ids
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)

  if (recent.length === 0) return null
  return <ProductRow title="Recently" accent="Viewed" products={recent} />
}

export default function RecentlyViewed() {
  const { user, authLoading } = useAuth()

  // Wait until we know who is logged in, or the guest list would flash first
  if (authLoading) return null

  const storageKey = recentKey(user?.id)
  // The key makes the row reload its list when the account changes
  return <RecentRow key={storageKey} storageKey={storageKey} />
}