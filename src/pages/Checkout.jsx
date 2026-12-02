import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { loadStripe } from '@stripe/stripe-js';
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import useCart from '../hooks/useCart';
import useUserData from '../hooks/useUserData';
import axiosSecure from '../api/axiosSecure';

const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

const CheckoutForm = () => {
  const { cartItems, subtotal, shippingFee, clearCart } = useCart();
  const { userData } = useUserData();
  const navigate = useNavigate();

  const stripe = useStripe();
  const elements = useElements();

  const [paymentMethod, setPaymentMethod] = useState(stripePublicKey ? 'stripe' : 'cod');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    if (userData) {
      if (userData.name) setValue('fullName', userData.name);
      if (userData.phone) setValue('phone', userData.phone);
      if (userData.address?.district) setValue('district', userData.address.district);
      if (userData.address?.street) setValue('street', userData.address.street);
    }
  }, [userData, setValue]);

  const discountAmount = appliedCoupon?.discountAmount || 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const { data } = await axiosSecure.post('/api/coupons/validate', {
        code: couponInput.trim(),
        subtotal,
      });
      setAppliedCoupon(data);
      toast.success(`Coupon ${data.code} applied (-৳${data.discountAmount})`);
    } catch (error) {
      setAppliedCoupon(null);
      toast.error(error.response?.data?.message || 'Invalid coupon code');
    }
  };

  const onSubmit = async (shippingAddress) => {
    if (cartItems.length === 0) return;
    setPlacingOrder(true);

    try {
      const orderItems = cartItems.map((item) => ({
        productId: item._id,
        quantity: item.quantity,
      }));

      let paymentIntentId;

      if (paymentMethod === 'stripe') {
        if (!stripe || !elements) {
          throw new Error('Stripe is still loading. Please try again.');
        }

        const { data: intentData } = await axiosSecure.post(
          '/api/payments/create-payment-intent',
          {
            items: orderItems,
            couponCode: appliedCoupon?.code,
          }
        );

        const cardElement = elements.getElement(CardElement);
        const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
          intentData.clientSecret,
          {
            payment_method: {
              card: cardElement,
              billing_details: {
                name: shippingAddress.fullName,
                email: userData?.email,
              },
            },
          }
        );

        if (stripeError) {
          throw new Error(stripeError.message);
        }

        if (paymentIntent.status !== 'succeeded') {
          throw new Error('Card payment did not succeed');
        }

        paymentIntentId = paymentIntent.id;
      }

      const { data: order } = await axiosSecure.post('/api/orders', {
        items: orderItems,
        shippingAddress,
        paymentMethod,
        paymentIntentId,
        couponCode: appliedCoupon?.code,
      });

      clearCart();
      toast.success(`Order ${order.orderNumber} placed successfully!`);
      navigate('/dashboard/my-orders');
    } catch (error) {
      toast.error(
        error.response?.data?.message || error.message || 'Checkout failed'
      );
    } finally {
      setPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="max-w-xl mx-auto py-20 px-4 text-center space-y-4">
        <h1 className="text-2xl font-bold text-zinc-100">Your cart is empty</h1>
        <Link
          to="/products"
          className="inline-block px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm rounded-lg"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 mb-8">Checkout</h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 lg:grid-cols-3 gap-8"
      >
        <div className="lg:col-span-2 space-y-6">
          {/* Shipping Info */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-zinc-100">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Full Name</label>
                <input
                  type="text"
                  {...register('fullName', { required: 'Full name is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                {errors.fullName && (
                  <p className="text-rose-400 text-xs mt-1">{errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Phone Number</label>
                <input
                  type="text"
                  placeholder="+880 1..."
                  {...register('phone', { required: 'Phone is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                {errors.phone && (
                  <p className="text-rose-400 text-xs mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  City / District
                </label>
                <input
                  type="text"
                  placeholder="Dhaka"
                  {...register('district', { required: 'District is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                {errors.district && (
                  <p className="text-rose-400 text-xs mt-1">{errors.district.message}</p>
                )}
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  placeholder="House, Road, Area"
                  {...register('street', { required: 'Street address is required' })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none focus:border-indigo-500"
                />
                {errors.street && (
                  <p className="text-rose-400 text-xs mt-1">{errors.street.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-zinc-100">Payment Method</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label
                className={`cursor-pointer border rounded-lg p-3.5 text-sm flex items-center gap-2 ${
                  paymentMethod === 'stripe'
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-100'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                } ${!stripePublicKey ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="stripe"
                  disabled={!stripePublicKey}
                  checked={paymentMethod === 'stripe'}
                  onChange={() => setPaymentMethod('stripe')}
                />
                <span>Card Payment (Stripe)</span>
              </label>

              <label
                className={`cursor-pointer border rounded-lg p-3.5 text-sm flex items-center gap-2 ${
                  paymentMethod === 'cod'
                    ? 'border-indigo-500 bg-indigo-500/10 text-zinc-100'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>Cash on Delivery</span>
              </label>
            </div>

            {paymentMethod === 'stripe' && stripePublicKey && (
              <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '14px',
                        color: '#f4f4f5',
                        '::placeholder': { color: '#71717a' },
                      },
                      invalid: { color: '#fb7185' },
                    },
                  }}
                />
              </div>
            )}

            {!stripePublicKey && (
              <p className="text-xs text-amber-400">
                Set VITE_STRIPE_PUBLISHABLE_KEY in .env.local to enable Stripe card checkout. Cash on Delivery is active.
              </p>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 h-fit space-y-5">
          <h2 className="text-base font-semibold text-zinc-100">Order Summary</h2>

          <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item._id} className="flex justify-between text-xs gap-2">
                <span className="text-zinc-300 line-clamp-1">
                  {item.title} × {item.quantity}
                </span>
                <span className="font-mono text-zinc-200 shrink-0">
                  ৳{(item.price * item.quantity).toLocaleString('en-BD')}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-zinc-800 flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Promo code"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-zinc-100 uppercase focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={handleApplyCoupon}
              className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-100 rounded-lg"
            >
              Apply
            </button>
          </div>

          <div className="space-y-2 text-xs pt-3 border-t border-zinc-800">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="font-mono text-zinc-200">
                ৳{subtotal.toLocaleString('en-BD')}
              </span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount ({appliedCoupon?.code})</span>
                <span className="font-mono">-৳{discountAmount.toLocaleString('en-BD')}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>Shipping</span>
              <span className="font-mono text-zinc-200">
                {shippingFee === 0 ? 'Free' : `৳${shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-sm font-semibold text-zinc-100 pt-2 border-t border-zinc-800">
              <span>Total</span>
              <span className="font-mono">৳{finalTotal.toLocaleString('en-BD')}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={placingOrder}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            {placingOrder
              ? 'Processing...'
              : paymentMethod === 'stripe'
                ? `Pay ৳${finalTotal.toLocaleString('en-BD')}`
                : 'Place Order (COD)'}
          </button>
        </div>
      </form>
    </div>
  );
};

const Checkout = () => {
  if (!stripePromise) {
    return <CheckoutForm />;
  }
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm />
    </Elements>
  );
};

export default Checkout;
