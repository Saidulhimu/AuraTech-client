import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import { ORDER_STATUS_STYLES } from '../../../constants/catalog';
import Loading from '../../Loading';

const AllOrders = () => {
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/orders/admin/all');
      return res.data;
    },
  });

  const updateStatus = async (id, status) => {
    try {
      await axiosSecure.patch(`/api/orders/${id}/status`, { status });
      toast.success(`Order status -> ${status}`);
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">All Orders</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Platform-wide order monitoring and fulfillment control.
        </p>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-zinc-950 border-b border-zinc-800 text-zinc-400">
            <tr>
              <th className="py-3 px-4">Order #</th>
              <th className="py-3 px-4">Buyer</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {orders.map((order) => (
              <tr key={order._id} className="hover:bg-zinc-800/30">
                <td className="py-3 px-4 font-mono text-zinc-100">
                  {order.orderNumber}
                </td>
                <td className="py-3 px-4 text-xs text-zinc-300">
                  {order.buyerEmail}
                </td>
                <td className="py-3 px-4 text-xs uppercase text-zinc-400">
                  {order.paymentMethod} ({order.paymentStatus})
                </td>
                <td className="py-3 px-4 font-mono">
                  ৳{Number(order.totalAmount).toLocaleString('en-BD')}
                </td>
                <td className="py-3 px-4">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order._id, e.target.value)}
                    className={`bg-zinc-950 border rounded px-2 py-1 text-xs capitalize ${
                      ORDER_STATUS_STYLES[order.status] || 'border-zinc-800'
                    }`}
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllOrders;
