import { useQuery } from '@tanstack/react-query';
import axiosPublic from '../../api/axiosPublic';
import Review from '../Review';

const fallbackReviews = [
  {
    _id: 'r1',
    buyerName: 'Shoab Akther',
    buyerPhoto: '/shoab.jpeg',
    rating: 5,
    productTitle: 'Sony WH-1000XM5 Wireless Headphones',
    comment: 'Active noise cancellation works great on flights and the packaging arrived sealed.',
    verifiedPurchase: true,
  },
  {
    _id: 'r2',
    buyerName: 'Jannatul Ferdous',
    buyerPhoto: '/jfr.jpeg',
    rating: 5,
    productTitle: 'Amazfit GTR 4 Smart Watch',
    comment: 'Sharp AMOLED screen and battery easily lasts over a week with notifications on.',
    verifiedPurchase: true,
  },
  {
    _id: 'r3',
    buyerName: 'Saidul Islam',
    buyerPhoto: '/saidul.jpg',
    rating: 5,
    productTitle: 'Keychron K2 Mechanical Keyboard',
    comment: 'Solid aluminum frame and reliable Bluetooth switching between laptop and tablet.',
    verifiedPurchase: true,
  },
  {
    _id: 'r4',
    buyerName: 'Sumaiya Islam',
    buyerPhoto: '/shova.jpeg',
    rating: 5,
    productTitle: 'Logitech MX Master 3S Mouse',
    comment: 'Ergonomic grip makes long editing sessions comfortable and MagSpeed scroll is silent.',
    verifiedPurchase: true,
  },
];

const UserReview = () => {
  const { data: reviews = [] } = useQuery({
    queryKey: ['featuredReviews'],
    queryFn: async () => {
      const res = await axiosPublic.get('/api/reviews/featured');
      return Array.isArray(res.data) && res.data.length > 0 ? res.data : fallbackReviews;
    },
  });

  const displayReviews = reviews.length > 0 ? reviews : fallbackReviews;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
          Customer Reviews
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Feedback from buyers who received their orders through AuraTech.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {displayReviews.map((item) => (
          <Review key={item._id} review={item} />
        ))}
      </div>
    </section>
  );
};

export default UserReview;
