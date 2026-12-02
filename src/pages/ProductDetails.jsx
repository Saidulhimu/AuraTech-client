import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  FiArrowLeft,
  FiCheckCircle,
  FiHeart,
  FiMinus,
  FiPlus,
  FiShield,
  FiShoppingCart,
  FiStar,
  FiTruck,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosPublic from '../api/axiosPublic';
import axiosSecure from '../api/axiosSecure';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useUserData from '../hooks/useUserData';
import Loading from './Loading';
import ProductCard from '../components/ProductCard';
import Review from '../components/Review';

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { userData, refetchUser } = useUserData();
  const queryClient = useQueryClient();

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const res = await axiosPublic.get(`/api/products/${id}`);
      return res.data;
    },
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['productReviews', id],
    queryFn: async () => {
      const res = await axiosPublic.get(`/api/reviews/product/${id}`);
      return res.data;
    },
  });

  if (isLoading) return <Loading />;

  if (isError || !data?.product) {
    return (
      <div className="max-w-3xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="text-2xl font-bold text-zinc-100">Product not found</h1>
        <Link
          to="/products"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg"
        >
          Back to Catalog
        </Link>
      </div>
    );
  }

  const { product, related = [] } = data;
  const gallery =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [product.imageUrl];
  const isWishlisted = (userData?.wishlist || []).includes(product._id);
  const outOfStock = Number(product.stock) <= 0;

  const handleWishlist = async () => {
    if (!user) {
      toast.error('Please sign in to save items');
      return;
    }
    try {
      const res = await axiosSecure.patch('/api/users/wishlist', {
        productId: product._id,
      });
      toast.success(res.data.wishlisted ? 'Saved to wishlist' : 'Removed from wishlist');
      refetchUser();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Wishlist update failed');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in to submit a review');
      return;
    }
    setSubmittingReview(true);
    try {
      await axiosSecure.post('/api/reviews', {
        productId: product._id,
        rating,
        comment,
      });
      toast.success('Thank you! Your verified review has been published.');
      setComment('');
      queryClient.invalidateQueries({ queryKey: ['productReviews', id] });
      queryClient.invalidateQueries({ queryKey: ['product', id] });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const specEntries = Object.entries(product.specs || {});

  return (
    <div className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8 space-y-16">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-zinc-100"
      >
        <FiArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image Gallery */}
        <div className="space-y-3">
          <div className="aspect-square bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <img
              src={gallery[selectedImage] || product.imageUrl}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="grid grid-cols-5 gap-2">
              {gallery.map((url, idx) => (
                <button
                  key={url + idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-lg overflow-hidden border ${
                    selectedImage === idx ? 'border-indigo-500' : 'border-zinc-800'
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
              <span className="text-indigo-400 font-medium">{product.category}</span>
              <span>•</span>
              <span>{product.brand}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100">
              {product.title}
            </h1>

            <div className="flex items-center gap-4 mt-3 text-sm">
              <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
                <FiStar className="w-4 h-4 fill-current" />
                {product.avgRating > 0 ? product.avgRating : 'No ratings yet'}
                {product.reviewCount > 0 && (
                  <span className="text-zinc-400 font-normal">
                    ({product.reviewCount} reviews)
                  </span>
                )}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${
                  outOfStock
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                }`}
              >
                {outOfStock ? 'Out of Stock' : `${product.stock} in stock`}
              </span>
            </div>
          </div>

          <div className="text-3xl font-bold text-zinc-100 font-mono">
            ৳{Number(product.price).toLocaleString('en-BD')}
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center border border-zinc-800 rounded-lg bg-zinc-900">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-zinc-300 hover:text-white"
              >
                <FiMinus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-mono">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Number(product.stock || 1), q + 1))
                }
                className="p-3 text-zinc-300 hover:text-white"
              >
                <FiPlus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, quantity)}
              className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 py-3 px-6 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-semibold rounded-lg text-sm transition-colors"
            >
              <FiShoppingCart className="w-4 h-4" />
              {outOfStock ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              className={`p-3 rounded-lg border transition-colors ${
                isWishlisted
                  ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
                  : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white'
              }`}
              aria-label="Toggle wishlist"
            >
              <FiHeart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Policies */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-zinc-800 text-xs text-zinc-300">
            <div className="flex items-center gap-2.5 bg-zinc-900/60 border border-zinc-800 p-3 rounded-lg">
              <FiShield className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>{product.warranty || '1 Year Official Warranty'}</span>
            </div>
            <div className="flex items-center gap-2.5 bg-zinc-900/60 border border-zinc-800 p-3 rounded-lg">
              <FiTruck className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>7-Day Replacement Guarantee</span>
            </div>
          </div>

          {specEntries.length > 0 && (
            <div className="pt-4 border-t border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-200 mb-3">
                Technical Specifications
              </h2>
              <div className="border border-zinc-800 rounded-xl overflow-hidden divide-y divide-zinc-800 text-xs">
                {specEntries.map(([key, value]) => (
                  <div key={key} className="grid grid-cols-3 bg-zinc-900/40">
                    <span className="px-4 py-2.5 text-zinc-400 font-medium bg-zinc-900">
                      {key}
                    </span>
                    <span className="col-span-2 px-4 py-2.5 text-zinc-200">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Verified Reviews Section */}
      <section className="pt-10 border-t border-zinc-800 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-fit space-y-4">
          <h2 className="text-lg font-semibold text-zinc-100">Write a Review</h2>
          <p className="text-xs text-zinc-400 flex items-center gap-1.5">
            <FiCheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            Available to buyers after order delivery
          </p>

          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Rating
              </label>
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Good</option>
                <option value={3}>3 Stars — Average</option>
                <option value={2}>2 Stars — Poor</option>
                <option value={1}>1 Star — Very Poor</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Your Review
              </label>
              <textarea
                rows={4}
                required
                minLength={5}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share build quality, performance, and delivery experience..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-lg"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Verified Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-400">
              No reviews yet for this product.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <Review key={rev._id} review={rev} />
              ))}
            </div>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="pt-10 border-t border-zinc-800 space-y-6">
          <h2 className="text-xl font-bold text-zinc-100">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
