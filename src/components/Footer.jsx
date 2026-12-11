import { useState } from 'react'
import { Link } from 'react-router-dom'


export default function Footer() {
  const [email, setEmail] = useState('')
    const [subscribed, setSubscribed] = useState(false)

    const handleSubscribe = (e) => {
      e.preventDefault()
      if (!email.trim()) return
      setSubscribed(true)
      setEmail('')
    }
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="font-heading text-xl font-bold">
            E-Gadget<span className="text-cyan">Setup</span>
          </p>
          <p className="mt-3 text-sm text-white/70">
            Technology meets innovation. Gadgets and accessories for your
            perfect setup.
          </p>
        </div>

        <div>
          <h3 className="font-heading font-semibold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link to="/?category=Smartphones" className="hover:text-cyan">Smartphones</Link></li>
            <li><Link to="/?category=Laptops" className="hover:text-cyan">Laptops</Link></li>
            <li><Link to="/?category=Gaming" className="hover:text-cyan">Gaming</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold">Help</h3>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link to="/help/shipping" className="hover:text-cyan">Shipping info</Link></li>
            <li><Link to="/help/returns" className="hover:text-cyan">Returns</Link></li>
            <li><Link to="/help/contact" className="hover:text-cyan">Contact us</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-heading font-semibold">Newsletter</h3>
          <p className="mt-3 text-sm text-white/70">Get deals in your inbox.</p>

          {subscribed ? (
            <p className="mt-3 text-sm font-medium text-cyan">
              Thanks for subscribing! ✓
            </p>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mt-3 flex overflow-hidden rounded-full bg-white"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                aria-label="Email address"
                className="w-full px-4 py-2 text-sm text-navy outline-none"
              />
              <button
                type="submit"
                className="bg-cyan px-4 text-sm font-semibold text-navy"
              >
                Join
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {new Date().getFullYear()} E-GadgetSetup. Demo store for portfolio purposes.
      </div>
    </footer>
  )
}