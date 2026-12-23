import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Heart, Star, ShoppingCart, Check } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { assetUrl } from '../lib/assetUrl'

export default function ProductCard({ product }) {
  const { name, price, oldPrice, rating, reviews, image, stock } = product
  const onSale = oldPrice !== null
  const inStock = stock > 0

  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const wished = isWishlisted(product.id)
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    addToCart(product)
    showToast(`${name} added to cart`)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  const handleBuyNow = () => {
    navigate('/checkout', { state: { buyNow: { id: product.id, qty: 1 } } })
  }

  const handleWishlist = () => {
    toggleWishlist(product.id)
    showToast(wished ? 'Removed from wishlist' : 'Saved to wishlist')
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
        onClick={handleWishlist}
        aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
        className="absolute right-5 top-5 z-10 rounded-full bg-white/80 p-1 text-muted hover:text-navy"
      >
        <Heart size={20} className={wished ? 'fill-red-500 text-red-500' : ''} />
      </button>

     {/* Image */}
    <Link to={`/product/${product.id}`}>
      <img
        src={assetUrl(image || '/images/placeholder.jpg')}
        alt={name}
        width="400"
        height="400"
        loading="lazy"
        onError={(e) => {
          if (e.currentTarget.dataset.fallback) return
          e.currentTarget.dataset.fallback = 'true'
          e.currentTarget.src = assetUrl('/images/placeholder.jpg')
        }}
        className="aspect-square w-full rounded-lg bg-cool object-cover"
      />
    </Link>

      {/* Title (reserves 2 lines so cards stay the same height) */}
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

      {/* Price + buttons pinned to the bottom */}
      <div className="mt-auto">
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-semibold">₱{price.toLocaleString()}</span>
          {onSale && (
            <span className="text-sm text-muted line-through">
              ₱{oldPrice.toLocaleString()}
            </span>
          )}
        </div>

        {inStock ? (
          <div className="mt-3 flex gap-2">
            {/* Add to Cart: always icon-only so it fits any card width */}
            <button
              type="button"
              onClick={handleAdd}
              aria-label="Add to cart"
              title="Add to cart"
              className="flex shrink-0 items-center justify-center rounded-lg border-2 border-cyan px-3 py-2 text-navy hover:bg-cyan/10"
            >
              {added ? <Check size={18} /> : <ShoppingCart size={18} />}
            </button>

            {/* Buy Now */}
            <button
              type="button"
              onClick={handleBuyNow}
              className="min-w-0 flex-1 truncate rounded-lg bg-cyan px-3 py-2 text-sm font-semibold text-navy hover:brightness-110"
            >
              Buy Now
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled
            className="mt-3 w-full cursor-not-allowed rounded-lg bg-gray-300 py-2 text-sm font-semibold text-gray-500"
          >
            Out of Stock
          </button>
        )}
      </div>
    </div>
  )
}