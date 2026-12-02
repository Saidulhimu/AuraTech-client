import { FiCheckCircle, FiShield, FiTruck } from 'react-icons/fi';

const About = () => {
  return (
    <div className="max-w-5xl mx-auto py-16 px-4 sm:px-6 lg:px-8 space-y-14">
      <div className="max-w-2xl space-y-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          About AuraTech
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-zinc-100 leading-tight">
          Authentic consumer electronics with transparent pricing and official warranty.
        </h1>
        <p className="text-zinc-400 text-sm sm:text-base leading-relaxed">
          AuraTech connects vetted electronics sellers with buyers across Bangladesh, ensuring sealed retail hardware, verifiable order tracking, and straightforward replacement support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
          <FiCheckCircle className="w-6 h-6 text-indigo-400" />
          <h3 className="text-base font-semibold text-zinc-100">Vetted Sellers</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Every seller account goes through manual verification before publishing hardware listings on the storefront.
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
          <FiTruck className="w-6 h-6 text-indigo-400" />
          <h3 className="text-base font-semibold text-zinc-100">Reliable Dispatch</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            24–48 hour metro delivery and 2–3 business day nationwide shipping with protective packaging.
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-xl space-y-3">
          <FiShield className="w-6 h-6 text-indigo-400" />
          <h3 className="text-base font-semibold text-zinc-100">7-Day Replacement</h3>
          <p className="text-zinc-400 text-sm leading-relaxed">
            Defective or incorrect deliveries qualify for fast replacement alongside brand warranty coverage.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;
