import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiPrinter } from 'react-icons/fi';
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';
import axiosSecure from '../../../api/axiosSecure';
import { ORDER_STATUS_STEPS, ORDER_STATUS_STYLES } from '../../../constants/catalog';
import Loading from '../../Loading';

const MyOrders = () => {
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['myOrders'],
    queryFn: async () => {
      const res = await axiosSecure.get('/api/orders/my');
      return res.data;
    },
  });

  const handleCancelOrder = async (order) => {
    const confirm = await Swal.fire({
      title: `Cancel order ${order.orderNumber}?`,
      text: 'Stock will be restored automatically.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      background: '#18181b',
      color: '#f4f4f5',
    });

    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.patch(`/api/orders/${order._id}/status`, {
        status: 'cancelled',
      });
      toast.success('Order cancelled');
      queryClient.invalidateQueries({ queryKey: ['myOrders'] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel order');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between no-print">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">My Orders</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Track delivery status and print order receipts.
          </p>
        </div>
        {orders.length > 0 && (
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-xs font-medium text-zinc-200 rounded-lg"
          >
            <FiPrinter className="w-4 h-4" />
            Print Receipts
          </button>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center text-sm text-zinc-400">
          You have not placed any orders yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentStepIdx = ORDER_STATUS_STEPS.indexOf(order.status);
            return (
              <div
                key={order._id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                  <div>
                    <p className="text-sm font-semibold text-zinc-100 font-mono">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-zinc-400">
                      Placed {new Date(order.createdAt).toLocaleDateString()} •{' '}
                      <span className="uppercase">{order.paymentMethod}</span> (
                      {order.paymentStatus})
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-xs font-medium px-2.5 py-1 rounded-md border capitalize ${
                        ORDER_STATUS_STYLES[order.status] || ''
                      }`}
                    >
                      {order.status}
                    </span>

                    {order.status === 'pending' && (
                      <button
                        onClick={() => handleCancelOrder(order)}
                        className="text-xs text-rose-400 hover:underline no-print"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {order.status !== 'cancelled' && (
                  <div className="grid grid-cols-4 gap-2 text-[11px]">
                    {ORDER_STATUS_STEPS.map((step, idx) => (
                      <div key={step} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            idx <= currentStepIdx ? 'bg-indigo-500' : 'bg-zinc-800'
                          }`}
                        />
                        <span
                          className={`capitalize block ${
                            idx <= currentStepIdx ? 'text-zinc-200' : 'text-zinc-500'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="divide-y divide-zinc-800/80">
                  {order.items.map((item, i) => (
                    <div key={i} className="py-2.5 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover bg-zinc-950"
                        />
                        <div>
                          <p className="text-zinc-200 font-medium">{item.title}</p>
                          <p className="text-xs text-zinc-400">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-mono text-zinc-200">
                        ৳{(item.price * item.quantity).toLocaleString('en-BD')}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-zinc-800 flex flex-wrap justify-between items-center text-xs text-zinc-400 gap-2">
                  <span>
                    Deliver to: {order.shippingAddress?.street},{' '}
                    {order.shippingAddress?.district} ({order.shippingAddress?.phone})
                  </span>
                  <span className="text-sm font-bold text-zinc-100 font-mono">
                    Total: ৳{Number(order.totalAmount).toLocaleString('en-BD')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
