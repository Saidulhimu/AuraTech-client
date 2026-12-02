import { useState } from 'react';
import { FiChevronDown } from 'react-icons/fi';

const faqsData = [
  {
    id: 1,
    question: 'How do I place an order on AuraTech?',
    answer:
      'Add items to your cart, review quantities in the cart drawer, proceed to checkout, enter your delivery address, and pay via Stripe card checkout or Cash on Delivery.',
  },
  {
    id: 2,
    question: 'What are the delivery timelines and shipping charges?',
    answer:
      'Orders inside metro areas typically arrive within 24–48 hours, and nationwide delivery takes 2–3 business days. Flat shipping is ৳120, or free on orders of ৳15,000 or more.',
  },
  {
    id: 3,
    question: 'What is your return and replacement policy?',
    answer:
      'We provide a 7-day replacement guarantee for defective or incorrect items. Keep the original retail box, accessories, and invoice to request a replacement.',
  },
  {
    id: 4,
    question: 'How do product warranties work?',
    answer:
      'Every product listing specifies its official manufacturer or distributor warranty period (typically 6 to 12 months), tracked directly against your AuraTech order number.',
  },
];

const Accordion = () => {
  const [activeId, setActiveId] = useState(1);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-zinc-400 mt-1">
          Shipping, payment, warranty, and return details.
        </p>
      </div>

      <div className="space-y-3">
        {faqsData.map((faq) => {
          const isOpen = activeId === faq.id;
          return (
            <div
              key={faq.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setActiveId(isOpen ? null : faq.id)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-zinc-800/40 transition-colors"
              >
                <span className="font-medium text-sm sm:text-base text-zinc-100">
                  {faq.question}
                </span>
                <FiChevronDown
                  className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-indigo-400' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="px-5 pb-4 pt-1 text-sm text-zinc-400 leading-relaxed border-t border-zinc-800/80">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default Accordion;
