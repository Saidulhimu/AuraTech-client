import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiFilter, FiSearch } from 'react-icons/fi';
import axiosPublic from '../api/axiosPublic';
import { PRODUCT_CATEGORIES } from '../constants/catalog';
import ProductCard from '../components/ProductCard';
import SkeletonCard from '../components/SkeletonCard';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const category = searchParams.get('category') || 'All';
  const brand = searchParams.get('brand') || 'All';
  const sort = searchParams.get('sort') || 'newest';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const page = Number(searchParams.get('page') || 1);
  const urlSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(urlSearch);

  // Debounce search query into URL
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== urlSearch) {
        const next = new URLSearchParams(searchParams);
        if (searchInput.trim()) next.set('search', searchInput.trim());
        else next.delete('search');
        next.set('page', '1');
        setSearchParams(next);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, urlSearch, searchParams, setSearchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || value === false) {
      next.delete(key);
    } else {
      next.set(key, String(value));
    }
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const { data, isLoading } = useQuery({
    queryKey: ['products', { urlSearch, category, brand, sort, maxPrice, inStock, page }],
    queryFn: async () => {
      const params = {
        search: urlSearch,
        category,
        brand,
        sort,
        page,
        limit: 12,
        ...(maxPrice ? { maxPrice } : {}),
        ...(inStock ? { inStock: 'true' } : {}),
      };
      const res = await axiosPublic.get('/api/products', { params });
      return res.data;
    },
  });

  const items = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;
  const brands = ['All', ...(data?.brands || [])];

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 mb-8 border-b border-zinc-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
            Product Catalog
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {total} {total === 1 ? 'product' : 'products'} available
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <FiSearch className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, brand, category..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 focus:border-indigo-500 rounded-lg pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="bestselling">Best Selling</option>
          </select>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowMobileFilters((prev) => !prev)}
        className="lg:hidden w-full mb-5 flex items-center justify-center gap-2 bg-zinc-900 border border-zinc-800 text-zinc-200 py-2.5 rounded-lg text-sm font-medium"
      >
        <FiFilter className="w-4 h-4 text-indigo-400" />
        {showMobileFilters ? 'Hide Filters' : 'Filters'}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <aside
          className={`${
            showMobileFilters ? 'block' : 'hidden'
          } lg:block bg-zinc-900 border border-zinc-800 rounded-xl p-5 h-fit space-y-6 lg:sticky lg:top-24`}
        >
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
              Category
            </h3>
            <div className="space-y-1">
              {['All', ...PRODUCT_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => updateParam('category', cat)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    category === cat
                      ? 'bg-indigo-600/15 text-indigo-400 font-medium'
                      : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-3">
              Brand
            </h3>
            <select
              value={brand}
              onChange={(e) => updateParam('brand', e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-4 border-t border-zinc-800">
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Max Price
              </h3>
              <span className="text-xs font-mono text-indigo-400">
                {maxPrice ? `৳${Number(maxPrice).toLocaleString()}` : 'Any'}
              </span>
            </div>
            <input
              type="range"
              min="1000"
              max="250000"
              step="1000"
              value={maxPrice || 250000}
              onChange={(e) =>
                updateParam(
                  'maxPrice',
                  Number(e.target.value) === 250000 ? '' : e.target.value
                )
              }
              className="w-full accent-indigo-500 cursor-pointer"
            />
          </div>

          <label className="pt-4 border-t border-zinc-800 flex items-center gap-2.5 cursor-pointer text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => updateParam('inStock', e.target.checked)}
              className="checkbox checkbox-sm checkbox-primary"
            />
            In stock only
          </label>

          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setSearchParams({});
            }}
            className="w-full py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-colors"
          >
            Reset All Filters
          </button>
        </aside>

        <div className="lg:col-span-3 space-y-8">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {[...Array(6)].map((_, idx) => (
                <SkeletonCard key={idx} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center">
              <h3 className="text-lg font-semibold text-zinc-200">No products found</h3>
              <p className="text-sm text-zinc-400 mt-1">
                Try clearing filters or searching with a different keyword.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {items.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              <button
                disabled={page <= 1}
                onClick={() => updateParam('page', page - 1)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40 hover:bg-zinc-800"
              >
                Previous
              </button>
              <span className="text-xs text-zinc-400 px-3">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => updateParam('page', page + 1)}
                className="px-3.5 py-2 text-xs font-medium rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40 hover:bg-zinc-800"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
