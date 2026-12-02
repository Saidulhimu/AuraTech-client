import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-800/80 pt-12 pb-8 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-zinc-800/80">
          <div className="space-y-3">
            <Link to="/" className="text-xl font-bold tracking-tight text-zinc-100 inline-block">
              <span className="text-indigo-400">Aura</span>Tech
            </Link>
            <p className="text-xs leading-relaxed text-zinc-400 max-w-xs">
              Verified consumer electronics, laptops, studio audio, and workspace hardware with official warranty across Bangladesh.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
              Storefront
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/products" className="hover:text-zinc-100 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Smartphones"
                  className="hover:text-zinc-100 transition-colors"
                >
                  Smartphones
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Laptops"
                  className="hover:text-zinc-100 transition-colors"
                >
                  Laptops
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Audio"
                  className="hover:text-zinc-100 transition-colors"
                >
                  Audio Gear
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
              Company
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/about" className="hover:text-zinc-100 transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-zinc-100 transition-colors">
                  Support & Contact
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-zinc-100 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/dashboard/overview" className="hover:text-zinc-100 transition-colors">
                  Account Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
              Support
            </h3>
            <ul className="space-y-2 text-xs">
              <li>Email: auratechhimu@gmail.com</li>
              <li>Helpline: +880 1575-873496</li>
              <li>Hours: 10:00 AM – 10:00 PM (Everyday)</li>
              <li>Shipping: 24–48 hrs Metro / 2–3 Days Nationwide</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} AuraTech. All rights reserved.</p>
          <p>7-Day Replacement Guarantee • Official Brand Warranty</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
