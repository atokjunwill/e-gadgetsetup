import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, Star } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'

export default function ProductCard({ product }) {
  const { name, price, oldPrice, rating, reviews, image, stock } = product
  const onSale = oldPrice !== null
  const inStock = stock > 0

  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const { showToast } = useToast()
  const wished = isWishlisted(product.id)
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addToCart(product)
    showToast(`${name} added to cart`)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <div className="relative flex h-full w-full flex-col rounded-xl bg-white p-3 shadow-sm transition hover:shadow-md">
      {/* Sale badge */}
      {onSale && (
        <span className="absolute left-5 top-5 z-10 rounded-full bg-cyan px-2 py-1 text-xs font-semibold text-navy">
          SALE
        </span>
      )}

      {/* Wishlist button */}
      <button
        type="button"
        onClick={() => toggleWishlist(product.id)}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute right-5 top-5 z-10 rounded-full bg-white/80 p-1 text-muted hover:text-navy"
      >
        <Heart size={20} className={wished ? 'fill-red-500 text-red-500' : ''} />
      </button>

      {/* Image */}
      <Link to={`/product/${product.id}`}>
        <img
          src={image || '/images/placeholder.jpg'}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = '/images/placeholder.jpg'
          }}
          className="aspect-square w-full rounded-lg bg-cool object-cover"
        />
      </Link>

      {/* Title (always reserves 2 lines so cards stay the same height) */}
      <h3 className="mt-3 line-clamp-2 min-h-[3rem] font-heading font-medium">
        <Link to={`/product/${product.id}`} className="hover:text-cyan">
          {name}
        </Link>
      </h3>

      {/* Rating */}
      <div className="mt-1 flex items-center gap-1 text-sm text-muted">
        <Star size={14} className="fill-cyan text-cyan" />
        {rating} ({reviews})
      </div>

      {/* Price + button pinned to the bottom */}
      <div className="mt-auto">
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold">₱{price.toLocaleString()}</span>
          {onSale && (
            <span className="text-sm text-muted line-through">
              ₱{oldPrice.toLocaleString()}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!inStock}
          className="mt-3 w-full rounded-lg bg-cyan py-2 font-semibold text-navy hover:brightness-110 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
        >
          {!inStock ? 'Out of Stock' : added ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  )
}