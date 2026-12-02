import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import useCart from '../hooks/useCart';

const Cart = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, shippingFee, total } =
    useCart();

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-12 text-center space-y-4">
          <p className="text-zinc-400 text-sm">Your cart is currently empty.</p>
          <Link
            to="/products"
            className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-lg"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {cartItems.map((item) => (
              <div
                key={item._id}
                className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex items-center gap-4"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-20 h-20 rounded-lg object-cover bg-zinc-950 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item._id}`}
                    className="font-medium text-zinc-100 hover:text-indigo-400 line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-zinc-400 mt-0.5">{item.brand}</p>
                  <p className="text-sm font-mono text-zinc-200 mt-1">
                    ৳{Number(item.price).toLocaleString('en-BD')}
                  </p>
                </div>

                <div className="inline-flex items-center border border-zinc-800 rounded-lg bg-zinc-950">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-2 text-zinc-400 hover:text-zinc-100"
                  >
                    <FiMinus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-mono">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-2 text-zinc-400 hover:text-zinc-100"
                  >
                    <FiPlus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item._id)}
                  className="p-2 text-zinc-500 hover:text-rose-400"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-fit space-y-4">
            <h2 className="text-base font-semibold text-zinc-100">Order Summary</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="font-mono text-zinc-200">
                  ৳{subtotal.toLocaleString('en-BD')}
                </span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span className="font-mono text-zinc-200">
                  {shippingFee === 0 ? 'Free' : `৳${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between font-semibold text-zinc-100 pt-3 border-t border-zinc-800">
                <span>Total</span>
                <span className="font-mono">৳{total.toLocaleString('en-BD')}</span>
              </div>
            </div>
            <Link
              to="/checkout"
              className="block w-full text-center py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
