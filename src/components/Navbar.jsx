import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Heart, ShoppingCart, Menu, X, Package, User, Settings } from 'lucide-react'
import { categories } from '../data/categories'
import { useStore } from '../context/StoreContext'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { cartCount, wishlist } = useStore()
  const { user, isAdmin } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  return (
    <header className="bg-navy text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4 md:gap-6">
        {/* Hamburger (phones only) */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          className="md:hidden"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        {/* Logo */}
        <Link to="/" className="font-heading text-xl font-bold">
          E-Gadget<span className="text-cyan">Setup</span>
        </Link>

        {/* Search bar */}
        <form
          onSubmit={handleSearch}
          className="flex flex-1 overflow-hidden rounded-full bg-white"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gadgets..."
            aria-label="Search gadgets"
            className="w-full px-4 py-2 text-navy outline-none"
          />
          <button
            type="submit"
            aria-label="Search"
            className="bg-cyan px-4 text-navy hover:brightness-110"
          >
            <Search size={20} />
          </button>
        </form>

        {/* Icons */}
        <div className="flex items-center gap-4">
          {isAdmin && (
            <Link to="/admin" aria-label="Admin dashboard">
              <Settings />
            </Link>
          )}

          <Link to="/login" aria-label={user ? 'My account' : 'Log in'} className="relative">
            <User />
            {user && (
              <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-cyan" />
            )}
          </Link>

          <Link to="/orders" aria-label="My orders" className="flex items-center gap-1">
            <Package />
            <span className="hidden text-sm md:inline">Orders</span>
          </Link>

          <Link to="/wishlist" aria-label="Wishlist" className="relative">
            <Heart />
            {wishlist.length > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-cyan text-xs font-bold text-navy">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link to="/cart" aria-label="Cart" className="relative">
            <ShoppingCart />
            {cartCount > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-cyan text-xs font-bold text-navy">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Category menu */}
      <nav
        className={`border-t border-white/10 ${menuOpen ? 'block' : 'hidden'} md:block`}
      >
        <ul className="mx-auto flex max-w-7xl flex-col px-4 text-sm md:flex-row md:gap-6 md:overflow-x-auto">
          {categories.map(({ name }) => (
            <li key={name}>
              <Link
                to={`/?category=${encodeURIComponent(name)}`}
                onClick={() => setMenuOpen(false)}
                className="block whitespace-nowrap py-3 text-white/80 hover:text-cyan"
              >
                {name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}