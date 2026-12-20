import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useProducts } from '../context/ProductsContext'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import usePageTitle from '../hooks/usePageTitle'

export default function Wishlist() {
  usePageTitle('Wishlist')
  const { products, loading } = useProducts()
  const { wishlist } = useStore()

  if (loading) {
    return <p className="text-muted">Loading...</p>
  }

  const saved = products.filter((p) => wishlist.includes(p.id))

  if (saved.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center">
        <Heart className="mx-auto text-muted" size={40} />
        <h1 className="mt-4 font-heading text-2xl font-bold">Your wishlist is empty</h1>
        <p className="mt-2 text-muted">Tap the heart on any product to save it here.</p>
        <Link to="/" className="mt-6 inline-block rounded-full bg-cyan px-6 py-3 font-semibold text-navy hover:brightness-110">
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <>
      <h1 className="mb-6 font-heading text-3xl font-bold">
        My <span className="text-cyan">Wishlist</span> ({saved.length})
      </h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {saved.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </>
  )
}