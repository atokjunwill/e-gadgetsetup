import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Heart, Star, Minus, Plus } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import ProductCard from '../components/ProductCard'
import Reviews from '../components/Reviews'
import usePageTitle from '../hooks/usePageTitle'
import { useAuth } from '../context/AuthContext'
import { recentKey } from '../lib/recent'

// The key resets qty, "Added" and the gallery when you open another product
export default function ProductDetail() {
  const { id } = useParams()
  return <ProductDetailContent key={id} id={id} />
}

function ProductDetailContent({ id }) {
  const { products, loading } = useProducts()
  const product = products.find((p) => p.id === Number(id))
  usePageTitle(product?.name)

  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const { showToast } = useToast()
  const { user, authLoading } = useAuth()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [activeImg, setActiveImg] = useState(0)
  const gallery = product?.images ?? [product?.image]
  

 // Save to this account's "recently viewed" list
  useEffect(() => {
    if (!product || authLoading) return
    const key = recentKey(user?.id)
    try {
      const saved = JSON.parse(localStorage.getItem(key)) ?? []
      const next = [product.id, ...saved.filter((x) => x !== product.id)].slice(0, 8)
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // storage unavailable, ignore
    }
}, [product, user?.id, authLoading])

  // Wait for the database before deciding the product is missing
  if (loading) {
    return <p className="text-muted">Loading...</p>
  }

  if (!product) {
    return (
      <div className="rounded-xl bg-white p-10 text-center">
        <p className="mb-4 text-muted">Product not found.</p>
        <Link to="/" className="font-semibold text-navy underline">
          Back to shop
        </Link>
      </div>
    )
  }

  const { name, category, brand, price, oldPrice, rating, reviews, stock, description } = product
  const onSale = oldPrice !== null
  const inStock = stock > 0
  const wished = isWishlisted(product.id)
  const related = products
    .filter((p) => p.category === category && p.id !== product.id)
    .slice(0, 4)

  const handleAdd = () => {
    addToCart(product, qty)
    showToast(`${name} added to cart`)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const handleWishlist = () => {
    toggleWishlist(product.id)
    showToast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
  }

  return (
    <>
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm text-muted hover:text-navy"
      >
        <ArrowLeft size={16} /> Back to shop
      </Link>

      <div className="grid gap-8 rounded-2xl bg-white p-6 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <img
            src={gallery[activeImg]}
            alt={name}
            onError={(e) => {
              e.currentTarget.onerror = null
              e.currentTarget.src = '/images/placeholder.svg'
            }}
            className="aspect-square w-full rounded-xl bg-cool object-cover"
          />

          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  aria-label={`Show image ${i + 1}`}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${
                    i === activeImg ? 'border-cyan' : 'border-transparent'
                  }`}
                >
                  <img
                    src={src}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/images/placeholder.svg'
                    }}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan">
            {category}
          </p>
          <h1 className="mt-1 font-heading text-3xl font-bold">{name}</h1>
          <p className="mt-1 text-sm text-muted">Brand: {brand}</p>

          <div className="mt-2 flex items-center gap-1 text-sm text-muted">
            <Star size={16} className="fill-cyan text-cyan" />
            {rating} ({reviews} reviews)
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">₱{price.toLocaleString()}</span>
            {onSale && (
              <span className="text-lg text-muted line-through">
                ₱{oldPrice.toLocaleString()}
              </span>
            )}
          </div>

          <p className={`mt-3 text-sm font-medium ${inStock ? 'text-green-600' : 'text-red-500'}`}>
            {inStock ? `In stock (${stock} left)` : 'Out of stock'}
          </p>

          <p className="mt-4 text-muted">{description}</p>

          {inStock && (
            <div className="mt-6 flex items-center gap-3">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="rounded-full border border-navy/20 p-1 hover:bg-cool"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center font-medium">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(stock, q + 1))}
                  aria-label="Increase quantity"
                  className="rounded-full border border-navy/20 p-1 hover:bg-cool"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!inStock}
              className="flex-1 rounded-lg bg-cyan py-3 font-semibold text-navy hover:brightness-110 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
            >
              {!inStock ? 'Out of Stock' : added ? 'Added ✓' : 'Add to Cart'}
            </button>
            <button
              type="button"
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              className="rounded-lg border border-navy/20 px-4 hover:bg-cool"
            >
              <Heart className={wished ? 'fill-red-500 text-red-500' : ''} />
            </button>
          </div>
        </div>
      </div>

      <Reviews productId={product.id} />

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 font-heading text-2xl font-bold">
            Related <span className="text-cyan">Products</span>
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}