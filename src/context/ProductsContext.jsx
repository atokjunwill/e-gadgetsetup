import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient'

const ProductsContext = createContext(null)

// Turns "images/x.png", "public/images/x.png" or "src/public/images/x.png"
// into "/images/x.png". Full web links (https://...) are left alone.
const fixPath = (path) => {
  if (!path) return ''
  if (/^https?:\/\//.test(path)) return path
  return '/' + path.replace(/^\/?(src\/)?(public\/)?/, '')
}

// Database names (snake_case) -> the names the app already uses
const toProduct = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  brand: r.brand,
  price: r.price,
  oldPrice: r.old_price,
  rating: Number(r.rating),
  reviews: r.reviews,
  stock: r.stock,
  isNew: r.is_new,
  description: r.description,
  image: fixPath(r.image),
  images: r.images?.length ? r.images.map(fixPath) : undefined,
})

async function fetchProducts() {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('id')

  if (error) {
    console.error('Supabase error:', error)
    return { error }
  }
  return { products: data.map(toProduct) }
}

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    fetchProducts().then((result) => {
      if (!active) return
      if (result.error) {
        setError('Could not load products. Please try again later.')
      } else {
        setProducts(result.products)
      }
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [])

  // Reload the list (after an order, a cancellation, or an admin edit)
  const refresh = async () => {
    const result = await fetchProducts()
    if (!result.error) setProducts(result.products)
  }

  return (
    <ProductsContext.Provider value={{ products, loading, error, refresh }}>
      {children}
    </ProductsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProducts() {
  return useContext(ProductsContext)
}