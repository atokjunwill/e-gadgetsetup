import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeroBanner from '../components/HeroBanner'
import FeatureStrip from '../components/FeatureStrip'
import CategoryGrid from '../components/CategoryGrid'
import ProductRow from '../components/ProductRow'
import ProductCard from '../components/ProductCard'
import { products } from '../data/products'
import usePageTitle from '../hooks/usePageTitle'

export default function Home() {
  usePageTitle('')

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category')
  const searchTerm = (searchParams.get('q') ?? '').trim().toLowerCase()
  const isFiltering = Boolean(selectedCategory || searchTerm)

  const [sortBy, setSortBy] = useState('default')

  const setSelectedCategory = (name) => {
    setSearchParams(name ? { category: name } : {})
  }

  const deals = products.filter((p) => p.oldPrice !== null)
  const newArrivals = products.filter((p) => p.isNew)

  const filtered = products.filter(
    (p) =>
      (!selectedCategory || p.category === selectedCategory) &&
      (!searchTerm ||
        `${p.name} ${p.category}`.toLowerCase().includes(searchTerm))
  )

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return 0
  })

  const heading =
    selectedCategory && searchTerm
      ? `${selectedCategory} · "${searchTerm}"`
      : selectedCategory ?? `Results for "${searchTerm}"`

  return (
    <>
      <HeroBanner />
      <FeatureStrip />
      <CategoryGrid selected={selectedCategory} onSelect={setSelectedCategory} />

      {isFiltering ? (
        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-2xl font-bold">
              {heading}{' '}
              <span className="text-cyan">({filtered.length})</span>
            </h2>

            <div className="flex items-center gap-4">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="rounded-lg border border-navy/20 bg-white px-3 py-2 text-sm"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
              <button
                type="button"
                onClick={() => setSearchParams({})}
                className="text-sm font-medium text-muted underline hover:text-navy"
              >
                Clear filter
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="rounded-xl bg-white p-8 text-center text-muted">
              No products found. Try a different search or category.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {sorted.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
          <ProductRow id="deals" title="Today's Best" accent="Deals" products={deals} />
          <ProductRow title="New" accent="Arrivals" products={newArrivals} />
        </>
      )}
    </>
  )
}