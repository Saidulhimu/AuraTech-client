import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiMail, FiPhone } from 'react-icons/fi';
import toast from 'react-hot-toast';
import axiosPublic from '../api/axiosPublic';

const Contact = () => {
  const [submitting, setSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setSubmitting(true);
    try {
      await axiosPublic.post('/api/contact', data);
      toast.success('Inquiry sent! Our support team will reply soon.');
      reset();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-14 px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
          Customer Support
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-zinc-100">
          How can we help you?
        </h1>
        <p className="text-zinc-400 text-sm">
          Questions about orders, warranty claims, or seller onboarding? Reach out below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-indigo-400 shrink-0">
              <FiMail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-semibold text-sm">Support Email</h3>
              <a
                href="mailto:auratechhimu@gmail.com"
                className="text-indigo-400 hover:underline text-sm mt-1 inline-block"
              >
                auratechhimu@gmail.com
              </a>
              <p className="text-zinc-500 text-xs mt-1">Response within 2–4 hours</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center text-indigo-400 shrink-0">
              <FiPhone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-zinc-100 font-semibold text-sm">Customer Helpline</h3>
              <p className="text-zinc-200 font-medium text-sm mt-1">+880 1575-873496</p>
              <p className="text-zinc-500 text-xs mt-1">10:00 AM – 10:00 PM Daily</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 bg-zinc-900 border border-zinc-800 p-6 sm:p-8 rounded-xl">
          <h2 className="text-lg font-semibold text-zinc-100 mb-5">Send an Inquiry</h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  {...register('name', { required: 'Name is required', minLength: 2 })}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
                />
                {errors.name && (
                  <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
                />
                {errors.email && (
                  <p className="text-rose-400 text-xs mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Subject
              </label>
              <input
                type="text"
                placeholder="Order status / Warranty question"
                {...register('subject', { required: 'Subject is required', minLength: 3 })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
              />
              {errors.subject && (
                <p className="text-rose-400 text-xs mt-1">{errors.subject.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                placeholder="Describe your question or order number..."
                {...register('message', {
                  required: 'Message is required',
                  minLength: { value: 10, message: 'Minimum 10 characters' },
                })}
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none resize-none"
              />
              {errors.message && (
                <p className="text-rose-400 text-xs mt-1">{errors.message.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-lg text-sm transition-colors"
            >
              {submitting ? 'Sending...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;
