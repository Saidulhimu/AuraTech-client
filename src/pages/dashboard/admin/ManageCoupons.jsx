import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import Loading from '../../Loading';

const ManageCoupons = () => {
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(10);
  const [maxDiscount, setMaxDiscount] = useState(2000);
  const [minOrderAmount, setMinOrderAmount] = useState(1000);

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['adminCoupons'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/coupons');
      return res.data;
    },
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axiosSecure.post('/api/coupons', {
        code,
        discountPercent: Number(discountPercent),
        maxDiscount: Number(maxDiscount),
        minOrderAmount: Number(minOrderAmount),
        isActive: true,
      });
      toast.success('Coupon created');
      setCode('');
      queryClient.invalidateQueries({ queryKey: ['adminCoupons'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create coupon');
    }
  };

  const toggleActive = async (coupon) => {
    try {
      await axiosSecure.patch(`/api/coupons/${coupon._id}`, {
        isActive: !coupon.isActive,
      });
      queryClient.invalidateQueries({ queryKey: ['adminCoupons'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Update failed');
    }
  };

  const deleteCoupon = async (id) => {
    try {
      await axiosSecure.delete(`/api/coupons/${id}`);
      toast.success('Coupon deleted');
      queryClient.invalidateQueries({ queryKey: ['adminCoupons'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Promo Coupons</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Create and manage checkout discount codes.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
      >
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Code</label>
          <input
            type="text"
            required
            placeholder="AURA10"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 uppercase"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Discount %</label>
          <input
            type="number"
            min="1"
            max="80"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Max Cap (৳)</label>
          <input
            type="number"
            min="0"
            value={maxDiscount}
            onChange={(e) => setMaxDiscount(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
          />
        </div>
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Min Order (৳)</label>
          <input
            type="number"
            min="0"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
          />
        </div>
        <button
          type="submit"
          className="py-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg"
        >
          Add Coupon
        </button>
      </form>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
            <tr>
              <th className="py-3 px-4">Code</th>
              <th className="py-3 px-4">Discount</th>
              <th className="py-3 px-4">Max Cap</th>
              <th className="py-3 px-4">Min Order</th>
              <th className="py-3 px-4">Used</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="py-3 px-4 font-mono font-semibold text-indigo-400">
                  {c.code}
                </td>
                <td className="py-3 px-4">{c.discountPercent}%</td>
                <td className="py-3 px-4 font-mono">৳{c.maxDiscount}</td>
                <td className="py-3 px-4 font-mono">৳{c.minOrderAmount}</td>
                <td className="py-3 px-4">{c.usedCount || 0}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button
                    onClick={() => toggleActive(c)}
                    className={`px-2.5 py-1 rounded text-xs border ${
                      c.isActive
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-500'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Inactive'}
                  </button>
                  <button
                    onClick={() => deleteCoupon(c._id)}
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

export default ManageCoupons;
