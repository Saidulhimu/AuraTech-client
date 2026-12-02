import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiStar, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import Loading from '../../Loading';

const ManageProducts = () => {
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['adminProducts'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/products/seller/my');
      return res.data;
    },
  });

  const toggleFeatured = async (product) => {
    try {
      await axiosSecure.patch(`/api/products/${product._id}/featured`, {
        isFeatured: !product.isFeatured,
      });
      toast.success(
        !product.isFeatured ? 'Marked as featured' : 'Removed from featured'
      );
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Action failed');
    }
  };

  const deleteProduct = async (id) => {
    try {
      await axiosSecure.delete(`/api/products/${id}`);
      toast.success('Product deleted');
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">All Store Products</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Feature products on the homepage or moderate listings.
        </p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
            <tr>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">Seller</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {products.map((p) => (
              <tr key={p._id} className="hover:bg-zinc-800/30">
                <td className="py-3 px-4 font-medium text-zinc-100">{p.title}</td>
                <td className="py-3 px-4 text-xs text-zinc-400">{p.sellerEmail}</td>
                <td className="py-3 px-4 font-mono">
                  ৳{Number(p.price).toLocaleString('en-BD')}
                </td>
                <td className="py-3 px-4">{p.stock}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button
                    onClick={() => toggleFeatured(p)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs border ${
                      p.isFeatured
                        ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400'
                    }`}
                  >
                    <FiStar className="w-3.5 h-3.5" />
                    {p.isFeatured ? 'Featured' : 'Feature'}
                  </button>
                  <button
                    onClick={() => deleteProduct(p._id)}
                    className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageProducts;
