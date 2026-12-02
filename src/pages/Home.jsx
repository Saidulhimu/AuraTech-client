import { Link } from 'react-router-dom';
import {
  FiBatteryCharging,
  FiCpu,
  FiHeadphones,
  FiMonitor,
  FiSmartphone,
  FiWatch,
} from 'react-icons/fi';
import Banner from '../components/home/Banner';
import FeatureProducts from '../components/home/FeatureProducts';
import UserReview from '../components/home/UserReview';
import Accordion from '../components/home/Accordion';

const categoryCards = [
  { name: 'Smartphones', icon: FiSmartphone },
  { name: 'Laptops', icon: FiCpu },
  { name: 'Audio', icon: FiHeadphones },
  { name: 'Wearables', icon: FiWatch },
  { name: 'Accessories', icon: FiMonitor },
  { name: 'Power & Charging', icon: FiBatteryCharging },
];

const Home = () => {
  return (
    <div className="pb-20 space-y-20">
      <Banner />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-100">
            Shop by Category
          </h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categoryCards.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              to={`/products?category=${encodeURIComponent(name)}`}
              className="bg-zinc-900 border border-zinc-800 hover:border-indigo-500/50 rounded-xl p-4 flex flex-col items-center justify-center gap-2.5 text-center transition-colors group"
            >
              <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-zinc-400 group-hover:text-indigo-400 transition-colors">
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-zinc-200">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <FeatureProducts />
      <UserReview />
      <Accordion />
    </div>
  );
};

export default Home;
