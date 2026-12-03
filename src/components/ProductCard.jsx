import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useUserData from '../hooks/useUserData';
import axiosSecure from '../api/axiosSecure';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { userData, refetchUser } = useUserData();

  if (!product) return null;

  const {
    _id,
    title,
    brand,
    category,
    price = 0,
    stock = 0,
    imageUrl,
    avgRating = 0,
    reviewCount = 0,
    description,
  } = product;

  const isWishlisted = (userData?.wishlist || []).includes(_id);
  const outOfStock = Number(stock) <= 0;

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      toast.error('Please sign in to save items to your wishlist');
      return;
    }

    try {
      const { data } = await axiosSecure.patch('/api/users/wishlist', { productId: _id });
      toast.success(data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
      refetchUser();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update wishlist');
    }
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1);
  };

  return (
    <div className="group bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-xl overflow-hidden transition-colors duration-200 flex flex-col justify-between">
      <Link to={`/products/${_id}`} className="block">
        <div className="relative h-52 bg-zinc-950 overflow-hidden border-b border-zinc-800">
          <img
            src={imageUrl}
            alt={title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/heroBanner.jpg';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />

          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span className="bg-zinc-950/90 text-zinc-200 text-[11px] font-medium px-2.5 py-1 rounded-md border border-zinc-800">
              {category}
            </span>
            {outOfStock && (
              <span className="bg-rose-950/90 text-rose-300 text-[11px] font-medium px-2 py-1 rounded-md border border-rose-800">
                Out of Stock
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-label="Toggle wishlist"
            className={`absolute top-3 right-3 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors ${
              isWishlisted
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                : 'bg-zinc-950/85 border-zinc-800 text-zinc-400 hover:text-zinc-100'
            }`}
          >
            <FiHeart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>

        <div className="p-4 pb-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
            <span className="font-medium text-zinc-300">{brand}</span>
            {reviewCount > 0 ? (
              <span className="flex items-center gap-1 text-amber-400 font-medium">
                <FiStar className="w-3.5 h-3.5 fill-current" />
                {avgRating} ({reviewCount})
              </span>
            ) : (
              <span className="text-zinc-500">New</span>
            )}
          </div>

          <h3
            className="font-semibold text-sm sm:text-base text-zinc-100 line-clamp-1 group-hover:text-indigo-400 transition-colors"
            title={title}
          >
            {title}
          </h3>

          <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>
      </Link>

      <div className="p-4 pt-3 mt-2 border-t border-zinc-800/80 flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] text-zinc-500 block">Price</span>
          <span className="text-base sm:text-lg font-bold text-zinc-100 font-mono">
            ৳{Number(price).toLocaleString('en-BD')}
          </span>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-medium rounded-lg text-xs transition-colors"
        >
          <FiShoppingCart className="w-3.5 h-3.5" />
          {outOfStock ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
