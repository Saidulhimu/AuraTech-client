import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { FiArrowRight } from 'react-icons/fi';
import axiosPublic from '../../api/axiosPublic';
import ProductCard from '../ProductCard';
import SkeletonCard from '../SkeletonCard';

const FeatureProducts = () => {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['featuredProducts'],
    queryFn: async () => {
      const featuredRes = await axiosPublic.get('/api/products?featured=true&limit=8');
      if (featuredRes.data?.items?.length > 0) {
        return featuredRes.data.items;
      }
      const latestRes = await axiosPublic.get('/api/products?limit=8&sort=newest');
      return latestRes.data?.items || [];
    },
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
            Featured Hardware
          </h2>
          <p className="text-sm text-zinc-400 mt-1">
            Curated devices and accessories currently in stock.
          </p>
        </div>

        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-400 hover:text-indigo-300"
        >
          View all products
          <FiArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, idx) => (
            <SkeletonCard key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-10 text-center">
          <p className="text-sm text-zinc-400">
            No products listed yet. Approved sellers can publish products from the dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((item) => (
            <ProductCard key={item._id} product={item} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeatureProducts;
