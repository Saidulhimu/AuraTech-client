import { Link } from 'react-router-dom';
import { FiArrowRight, FiShield, FiTruck } from 'react-icons/fi';

const Banner = () => {
  return (
    <section
      className="relative w-full min-h-[76vh] flex items-center bg-cover bg-center border-b border-zinc-800/80"
      style={{ backgroundImage: "url('/heroBanner.jpg')" }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/95 via-zinc-950/80 to-zinc-950/50" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Authorized Consumer Electronics
          </p>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-zinc-100 leading-[1.15]">
            Hardware built for work, audio, and everyday speed.
          </h1>

          <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
            Shop verified smartphones, laptops, studio headphones, and workspace peripherals with transparent pricing and official brand warranty.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
            >
              Browse Catalog
              <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/products?category=Laptops"
              className="px-6 py-3 rounded-lg font-medium text-sm text-zinc-200 bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700 transition-colors"
            >
              Shop Laptops
            </Link>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <span className="inline-flex items-center gap-1.5">
              <FiShield className="w-4 h-4 text-indigo-400" />
              Official Brand Warranty
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FiTruck className="w-4 h-4 text-indigo-400" />
              Free Delivery Over ৳15,000
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Banner;
