import { useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import { ORDER_STATUS_STYLES } from '../../../constants/catalog';
import Loading from '../../Loading';

const SellerOrders = () => {
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['sellerOrders'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/orders/seller');
      return res.data;
    },
  });

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      await axiosSecure.patch(`/api/orders/${orderId}/status`, { status: nextStatus });
      toast.success(`Order updated to ${nextStatus}`);
      queryClient.invalidateQueries({ queryKey: ['sellerOrders'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Status update failed');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Incoming Seller Orders</h1>
        <p className="text-sm text-zinc-400 mt-1">
          Orders containing your listed products.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-sm text-zinc-400">
          No orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                <div>
                  <p className="text-sm font-semibold font-mono text-zinc-100">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-zinc-400">
                    Buyer: {order.buyerName} ({order.buyerEmail}) •{' '}
                    {order.shippingAddress?.district}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs px-2.5 py-1 rounded border capitalize ${
                      ORDER_STATUS_STYLES[order.status] || ''
                    }`}
                  >
                    {order.status}
                  </span>

                  <select
                    value={order.status}
                    disabled={order.status === 'cancelled' || order.status === 'delivered'}
                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 disabled:opacity-50"
                  >
                    <option value="pending">pending</option>
                    <option value="confirmed">confirmed</option>
                    <option value="shipped">shipped</option>
                    <option value="delivered">delivered</option>
                    <option value="cancelled">cancelled</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-zinc-300">
                    <span>
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-mono">
                      ৳{(item.price * item.quantity).toLocaleString('en-BD')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SellerOrders;
