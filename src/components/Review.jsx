import { FiCheckCircle, FiStar } from 'react-icons/fi';

const Review = ({ review }) => {
  const {
    buyerName,
    name,
    buyerPhoto,
    avatar,
    rating = 5,
    comment,
    productTitle,
    product,
    verifiedPurchase,
  } = review;

  const displayName = buyerName || name || 'Customer';
  const displayProduct = productTitle || product;
  const displayAvatar = buyerPhoto || avatar;

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-0.5 text-amber-400">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < Math.round(rating) ? 'fill-current' : 'text-zinc-700'
                }`}
              />
            ))}
          </div>
          {verifiedPurchase && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
              <FiCheckCircle className="w-3 h-3" />
              Verified
            </span>
          )}
        </div>

        {displayProduct && (
          <p className="text-xs font-medium text-indigo-400 mb-2 line-clamp-1">
            {displayProduct}
          </p>
        )}

        <p className="text-zinc-300 text-sm leading-relaxed mb-5">
          &ldquo;{comment}&rdquo;
        </p>
      </div>

      <div className="flex items-center gap-3 pt-3 border-t border-zinc-800">
        {displayAvatar ? (
          <img
            src={displayAvatar}
            alt={displayName}
            className="w-9 h-9 rounded-full object-cover bg-zinc-800"
          />
        ) : (
          <div className="w-9 h-9 rounded-full bg-indigo-600/20 text-indigo-300 flex items-center justify-center text-xs font-semibold">
            {displayName.slice(0, 2).toUpperCase()}
          </div>
        )}
        <div>
          <h4 className="font-medium text-zinc-100 text-sm">{displayName}</h4>
          <span className="text-[11px] text-zinc-500">Customer</span>
        </div>
      </div>
    </div>
  );
};

export default Review;
