import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeroBanner from '../components/HeroBanner'
import FeatureStrip from '../components/FeatureStrip'
import CategoryGrid from '../components/CategoryGrid'
import ProductRow from '../components/ProductRow'
import ProductCard from '../components/ProductCard'
import ProductSkeleton from '../components/ProductSkeleton'
import { useProducts } from '../context/ProductsContext'
import usePageTitle from '../hooks/usePageTitle'

export default function Home() {
  usePageTitle('')

  const { products, loading, error } = useProducts()

  const [searchParams, setSearchParams] = useSearchParams()
  const selectedCategory = searchParams.get('category')
  const searchTerm = (searchParams.get('q') ?? '').trim().toLowerCase()
  const isFiltering = Boolean(selectedCategory || searchTerm)

  const [sortBy, setSortBy] = useState('default')
  const [brand, setBrand] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStockOnly, setInStockOnly] = useState(false)

  // Recently viewed ids, read once when the page loads
  const [recentIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('recent')) ?? []
    } catch {
      return []
    }
  })
  const recent = recentIds
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean)

  const setSelectedCategory = (name) => {
    setSearchParams(name ? { category: name } : {})
  }

  const deals = products.filter((p) => p.oldPrice !== null)
  const newArrivals = products.filter((p) => p.isNew)

  // Products matching the category and search text
  const base = products.filter(
    (p) =>
      (!selectedCategory || p.category === selectedCategory) &&
      (!searchTerm ||
        `${p.name} ${p.category}`.toLowerCase().includes(searchTerm))
  )

  // Brands available inside this result set
  const brands = [...new Set(base.map((p) => p.brand))].sort()
  const activeBrand = brands.includes(brand) ? brand : ''

  // Apply the extra filters
  const filtered = base.filter(
    (p) =>
      (!activeBrand || p.brand === activeBrand) &&
      (minPrice === '' || p.price >= Number(minPrice)) &&
      (maxPrice === '' || p.price <= Number(maxPrice)) &&
      (!inStockOnly || p.stock > 0)
  )

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return 0
  })

  const clearAll = () => {
    setSearchParams({})
    setBrand('')
    setMinPrice('')
    setMaxPrice('')
    setInStockOnly(false)
  }

  const heading =
    selectedCategory && searchTerm
      ? `${selectedCategory} · "${searchTerm}"`
      : selectedCategory ?? `Results for "${searchTerm}"`

  return (
    <>
      <HeroBanner />
      <FeatureStrip />
      <CategoryGrid selected={selectedCategory} onSelect={setSelectedCategory} />

      {loading ? (
        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <ProductSkeleton key={n} />
          ))}
        </div>
      ) : error ? (
        <p className="mt-12 rounded-xl bg-white p-8 text-center text-red-500">
          {error}
        </p>
      ) : isFiltering ? (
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
                onClick={clearAll}
                className="text-sm font-medium text-muted underline hover:text-navy"
              >
                Clear filter
              </button>
            </div>
          </div>

          {/* Filter bar */}
          <div className="mb-6 flex flex-wrap items-end gap-4 rounded-xl bg-white p-4 shadow-sm">
            <label className="text-sm">
              <span className="block font-medium">Brand</span>
              <select
                value={activeBrand}
                onChange={(e) => setBrand(e.target.value)}
                className="mt-1 rounded-lg border border-navy/20 px-3 py-2"
              >
                <option value="">All brands</option>
                {brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              <span className="block font-medium">Min price (₱)</span>
              <input
                type="number"
                min="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="mt-1 w-28 rounded-lg border border-navy/20 px-3 py-2"
              />
            </label>

            <label className="text-sm">
              <span className="block font-medium">Max price (₱)</span>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="mt-1 w-28 rounded-lg border border-navy/20 px-3 py-2"
              />
            </label>

            <label className="flex items-center gap-2 pb-2 text-sm font-medium">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              In stock only
            </label>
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
          {recent.length > 0 && (
            <ProductRow title="Recently" accent="Viewed" products={recent} />
          )}
        </>
      )}
    </>
  )
}