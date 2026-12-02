import { Link } from 'react-router-dom';
import { FiMinus, FiPlus, FiShoppingBag, FiTrash2, FiX } from 'react-icons/fi';
import useCart from '../hooks/useCart';

const CartDrawer = () => {
  const {
    cartItems,
    isDrawerOpen,
    setIsDrawerOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingFee,
    total,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsDrawerOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-zinc-950 border-l border-zinc-800 h-full flex flex-col justify-between z-10">
        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiShoppingBag className="w-5 h-5 text-indigo-400" />
            <h2 className="font-semibold text-zinc-100">Your Cart</h2>
          </div>
          <button
            onClick={() => setIsDrawerOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900"
            aria-label="Close cart"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <p className="text-zinc-400 text-sm">Your shopping cart is empty.</p>
              <Link
                to="/products"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-block px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium rounded-lg"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            cartItems.map((item) => (
              <div
                key={item._id}
                className="flex gap-3 bg-zinc-900 border border-zinc-800 rounded-xl p-3"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-16 h-16 rounded-lg object-cover bg-zinc-950 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item._id}`}
                    onClick={() => setIsDrawerOpen(false)}
                    className="text-sm font-medium text-zinc-100 hover:text-indigo-400 line-clamp-1"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-zinc-400 mt-0.5 font-mono">
                    ৳{Number(item.price).toLocaleString('en-BD')}
                  </p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-zinc-800 rounded-lg bg-zinc-950">
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-100"
                        aria-label="Decrease quantity"
                      >
                        <FiMinus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-mono text-zinc-100">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-100"
                        aria-label="Increase quantity"
                      >
                        <FiPlus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="text-zinc-500 hover:text-rose-400 p-1"
                      aria-label="Remove item"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-5 border-t border-zinc-800 bg-zinc-900/50 space-y-3">
            <div className="space-y-1.5 text-xs">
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
              <div className="flex justify-between text-sm font-semibold text-zinc-100 pt-2 border-t border-zinc-800">
                <span>Total</span>
                <span className="font-mono">৳{total.toLocaleString('en-BD')}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={() => setIsDrawerOpen(false)}
                className="text-center py-2.5 px-4 rounded-lg border border-zinc-700 hover:bg-zinc-800 text-zinc-200 text-xs font-medium"
              >
                View Cart
              </Link>
              <Link
                to="/checkout"
                onClick={() => setIsDrawerOpen(false)}
                className="text-center py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
