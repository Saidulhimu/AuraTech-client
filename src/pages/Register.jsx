import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import useUserData from '../hooks/useUserData';
import { isFirebaseConfigured } from '../firebase-config/firebase';
import axiosSecure from '../api/axiosSecure';
import GoogleLogin from '../components/login-registration/GoogleLogin';

const Register = () => {
  const { createUser, updateUserProfile, exchangeFirebaseTokenForJWT } = useAuth();
  const { refetchUser } = useUserData();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: { role: 'buyer' },
  });

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please sign in instead.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters.';
      default:
        return 'Failed to create account. Please try again.';
    }
  };

  const onSubmit = async (data) => {
    setError('');
    setSubmitting(true);

    try {
      const credential = await createUser(data.email, data.password);
      await updateUserProfile(data.name);

      // Exchange token explicitly before saving profile to prevent race condition
      await exchangeFirebaseTokenForJWT(credential.user);
      await axiosSecure.post('/api/users', {
        name: data.name,
        email: data.email,
        role: data.role,
      });

      await refetchUser();

      toast.success(
        data.role === 'seller'
          ? 'Account created! Seller privileges activate after admin approval.'
          : 'Account created! Welcome to AuraTech.'
      );
      navigate('/', { replace: true });
    } catch (err) {
      console.error('Registration error:', err);
      setError(
        err.response?.data?.message ||
          (err.code ? getErrorMessage(err.code) : err.message)
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800">
        <div className="hidden lg:flex flex-col justify-between p-8 bg-zinc-950 border-r border-zinc-800">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-400">
            Create AuraTech Account
          </span>

          <div className="space-y-4">
            <img
              src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80"
              alt="Workspace setup"
              className="w-full h-48 object-cover rounded-xl border border-zinc-800"
            />
            <h1 className="text-2xl font-bold text-zinc-100 leading-snug">
              Join as a Buyer or apply to become a verified Seller.
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Buyer accounts activate immediately. Seller accounts are reviewed by an administrator before publishing inventory.
            </p>
          </div>

          <p className="text-xs text-zinc-500">
            Secure Stripe & Cash on Delivery Checkout
          </p>
        </div>

        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto space-y-5">
            <div>
              <h2 className="text-2xl font-bold text-zinc-100">Register</h2>
              <p className="text-xs text-zinc-400 mt-1">
                Fill in your details to set up your account.
              </p>
            </div>

            {!isFirebaseConfigured && (
              <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 p-3 rounded-lg text-xs">
                Firebase keys are not set yet. Copy <span className="font-mono">.env.example</span> to{' '}
                <span className="font-mono">.env.local</span> and add your Firebase config to enable registration &amp; Google Login.
              </div>
            )}

            {error && (
              <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 p-3 rounded-lg text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Your full name"
                  {...register('name', {
                    required: 'Full name is required',
                    minLength: { value: 2, message: 'Minimum 2 characters' },
                  })}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 text-sm text-zinc-100 focus:outline-none"
                />
                {errors.name && (
                  <p className="text-rose-400 text-xs mt-1">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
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

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Account Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 text-xs font-medium text-zinc-200 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-500/10">
                    <input
                      type="radio"
                      value="buyer"
                      {...register('role', { required: true })}
                      className="sr-only"
                    />
                    Buyer Account
                  </label>

                  <label className="cursor-pointer rounded-lg border border-zinc-800 bg-zinc-950 p-2.5 text-xs font-medium text-zinc-200 has-[:checked]:border-indigo-500 has-[:checked]:bg-indigo-500/10">
                    <input
                      type="radio"
                      value="seller"
                      {...register('role', { required: true })}
                      className="sr-only"
                    />
                    Seller Account
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Min 6 chars, uppercase & lowercase"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Minimum 6 characters' },
                      pattern: {
                        value: /(?=.*[A-Z])(?=.*[a-z])/,
                        message: 'Include uppercase and lowercase letters',
                      },
                    })}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 pr-12 text-sm text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 text-xs"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-rose-400 text-xs mt-1">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Re-enter password"
                    {...register('confirmPassword', {
                      required: 'Please confirm password',
                      validate: (val) =>
                        val === watch('password') || 'Passwords do not match',
                    })}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-lg px-3.5 py-2.5 pr-12 text-sm text-zinc-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-300 text-xs"
                  >
                    {showConfirmPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-rose-400 text-xs mt-1">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors"
              >
                {submitting ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <div className="relative py-1">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-zinc-900 px-3 text-zinc-500">Or</span>
              </div>
            </div>

            <GoogleLogin
              onError={(err) =>
                setError(
                  err?.response?.data?.message ||
                    (err?.code ? getErrorMessage(err.code) : err?.message || 'Google sign-in failed.')
                )
              }
            />

            <p className="text-center text-xs text-zinc-400">
              Already have an account?{' '}
              <Link to="/login" className="text-indigo-400 hover:underline font-medium">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
