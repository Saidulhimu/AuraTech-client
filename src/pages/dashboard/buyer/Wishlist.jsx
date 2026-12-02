import { useQuery } from '@tanstack/react-query';
import axiosSecure from '../../../api/axiosSecure';
import ProductCard from '../../../components/ProductCard';
import Loading from '../../Loading';

const Wishlist = () => {
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['wishlistProducts'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/users/wishlist/products');
      return res.data;
    },
  });

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Saved Wishlist</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Products you bookmarked for later.
        </p>
      </div>

      {products.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-sm text-zinc-400">
          Your wishlist is empty. Tap the heart icon on any product card to save it here.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
