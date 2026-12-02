import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FiAlertCircle, FiBox, FiDollarSign, FiHeart, FiShoppingBag } from 'react-icons/fi';
import useAuth from '../../hooks/useAuth';
import useUserData from '../../hooks/useUserData';
import axiosSecure from '../../api/axiosSecure';

const Overview = () => {
  const { user } = useAuth();
  const { userData } = useUserData();

  const role = userData?.role || 'buyer';
  const isSeller = role === 'seller';
  const isAdmin = role === 'admin';

  const { data: orders = [] } = useQuery({
    queryKey: ['overviewOrders', role],
    enabled: Boolean(userData),
    queryFn: async () => {
      if (isAdmin) {
        const res = await axiosSecure.get('/api/orders/admin/all');
        return res.data;
      }
      if (isSeller && userData?.status === 'approved') {
        const res = await axiosSecure.get('/api/orders/seller');
        return res.data;
      }
      const res = await axiosSecure.get('/api/orders/my');
      return res.data;
    },
  });

  const { data: myProducts = [] } = useQuery({
    queryKey: ['overviewSellerProducts', role],
    enabled: Boolean((isSeller && userData?.status === 'approved') || isAdmin),
    queryFn: async () => {
      const res = await axiosSecure.get('/api/products/seller/my');
      return res.data;
    },
  });

  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

  const chartData = Object.values(
    orders.reduce((acc, order) => {
      const month = new Date(order.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!acc[month]) acc[month] = { date: month, revenue: 0, orders: 0 };
      if (order.status !== 'cancelled') {
        acc[month].revenue += Number(order.totalAmount || 0);
      }
      acc[month].orders += 1;
      return acc;
    }, {})
  ).slice(-7);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">
          Welcome back, {userData?.name || user?.displayName || 'User'}
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Account role:{' '}
          <span className="capitalize text-indigo-400 font-medium">{role}</span>
          {userData?.status && (
            <span className="ml-2 text-xs px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-300 capitalize">
              {userData.status}
            </span>
          )}
        </p>
      </div>

      {isSeller && userData?.status === 'pending' && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 flex items-start gap-3 text-sm text-amber-300">
          <FiAlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Seller account pending approval</p>
            <p className="text-xs text-amber-300/80 mt-0.5">
              An administrator must approve your seller account before you can publish or manage inventory.
            </p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>{isSeller || isAdmin ? 'Total Orders' : 'My Orders'}</span>
            <FiShoppingBag className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-100 mt-2 font-mono">
            {orders.length}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>{isSeller || isAdmin ? 'Order Volume' : 'Total Spent'}</span>
            <FiDollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold text-zinc-100 mt-2 font-mono">
            ৳{totalRevenue.toLocaleString('en-BD')}
          </p>
        </div>

        {(isSeller || isAdmin) ? (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs">
              <span>Active Listings</span>
              <FiBox className="w-4 h-4 text-indigo-400" />
            </div>
            <p className="text-2xl font-bold text-zinc-100 mt-2 font-mono">
              {myProducts.length}
            </p>
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
            <div className="flex items-center justify-between text-zinc-400 text-xs">
              <span>Saved Wishlist</span>
              <FiHeart className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-2xl font-bold text-zinc-100 mt-2 font-mono">
              {userData?.wishlist?.length || 0}
            </p>
          </div>
        )}

        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Email</span>
          </div>
          <p className="text-sm font-medium text-zinc-200 mt-3 truncate">
            {user?.email}
          </p>
        </div>
      </div>

      {/* Revenue / Activity Chart */}
      {chartData.length > 0 && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-base font-semibold text-zinc-100 mb-4">
            Recent Order Activity
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="date" stroke="#a1a1aa" fontSize={12} />
                <YAxis stroke="#a1a1aa" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid #27272a',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default Overview;
